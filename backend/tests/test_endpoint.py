"""Endpoint tests for the SpecBridge API.

These tests exercise the public HTTP contract without calling Gemini.  The
blank API-key environment and the guard mock make accidental provider calls
fail immediately.
"""

from __future__ import annotations

import os
import unittest
from unittest.mock import patch

from fastapi.testclient import TestClient

from backend.main import app


class AnalyzeEndpointTests(unittest.TestCase):
    """Tests for /health and /api/analyze."""

    @classmethod
    def setUpClass(cls) -> None:
        cls.client = TestClient(app)

    def no_gemini_environment(self):
        """Return a blank-key environment and a guard against provider calls."""
        return patch.dict(os.environ, {"GEMINI_API_KEY": ""}, clear=False)

    def test_health_returns_ok(self) -> None:
        response = self.client.get("/health")

        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.json(), {"status": "ok"})

    def test_analyze_uses_deterministic_extraction_and_returns_confirmed_brief(self) -> None:
        request_text = (
            "Build a booking portal for patients by 2027. "
            "We will provide content. Budget is 5000."
        )

        with self.no_gemini_environment(), patch(
            "backend.extractor._gemini_extract",
            side_effect=AssertionError("Gemini must not be called with a blank API key"),
        ):
            response = self.client.post("/api/analyze", json={"request_text": request_text})

        self.assertEqual(response.status_code, 200)
        body = response.json()
        self.assertEqual(body["original_text"], request_text)
        self.assertEqual(len(body["items"]), 5)
        self.assertEqual(
            [item["status"] for item in body["items"]],
            ["Confirmed", "Confirmed", "Confirmed", "Missing", "Missing"],
        )
        self.assertTrue(all(item["quote_verified"] for item in body["items"][:3]))
        self.assertTrue(all(item["quote_verified"] is False for item in body["items"][3:]))
        self.assertEqual(body["vague_terms"], [])
        self.assertEqual(
            [question["related_item_id"] for question in body["questions"]],
            ["req-m1", "req-m2"],
        )
        self.assertEqual(
            body["brief"]["summary"],
            "Draft brief based on 3 explicitly confirmed requirement(s).",
        )
        self.assertEqual(
            body["brief"]["confirmed_deliverables"],
            [item["label"] for item in body["items"][:3]],
        )
        self.assertEqual(
            body["brief"]["open_decisions"],
            [item["label"] for item in body["items"][3:]],
        )

    def test_analyze_returns_vague_item_and_source_defined_missing_questions(self) -> None:
        request_text = "Build a modern portal for patients."

        with self.no_gemini_environment(), patch(
            "backend.extractor._gemini_extract",
            side_effect=AssertionError("Gemini must not be called with a blank API key"),
        ):
            response = self.client.post("/api/analyze", json={"request_text": request_text})

        self.assertEqual(response.status_code, 200)
        body = response.json()

        self.assertEqual(len(body["items"]), 6)
        extracted_item = body["items"][0]
        self.assertEqual(extracted_item["id"], "req-1")
        self.assertEqual(extracted_item["status"], "Unclear")
        self.assertEqual(extracted_item["category"], "design")
        self.assertEqual(extracted_item["quote"], request_text)
        self.assertTrue(extracted_item["quote_verified"])

        missing_items = body["items"][1:]
        self.assertEqual(
            [item["label"] for item in missing_items],
            [
                "Exact delivery deadline",
                "Budget and scope limits",
                "Content and asset ownership",
                "Acceptance criteria",
                "Third-party integrations",
            ],
        )
        self.assertTrue(all(item["status"] == "Missing" for item in missing_items))
        self.assertTrue(all(item["quote"] is None for item in missing_items))
        self.assertTrue(all(item["quote_verified"] is False for item in missing_items))
        self.assertEqual(
            [question["related_item_id"] for question in body["questions"]],
            ["req-1", "req-m1", "req-m2", "req-m3", "req-m4", "req-m5"],
        )
        self.assertEqual(body["vague_terms"][0]["term"], "modern")
        self.assertEqual(body["brief"]["confirmed_deliverables"], [])
        self.assertEqual(
            body["brief"]["open_decisions"],
            [item["label"] for item in body["items"]],
        )
        self.assertEqual(body["brief"]["summary"], "To be confirmed")

    def test_analyze_rejects_missing_request_text(self) -> None:
        response = self.client.post("/api/analyze", json={})

        self.assertEqual(response.status_code, 422)
        self.assertEqual(response.json()["detail"][0]["type"], "missing")

    def test_analyze_rejects_short_request_text(self) -> None:
        response = self.client.post("/api/analyze", json={"request_text": "short"})

        self.assertEqual(response.status_code, 422)
        self.assertEqual(response.json()["detail"][0]["type"], "string_too_short")

    def test_analyze_rejects_whitespace_only_request_text(self) -> None:
        response = self.client.post("/api/analyze", json={"request_text": "          "})

        self.assertEqual(response.status_code, 422)
        self.assertEqual(response.json()["detail"][0]["type"], "string_too_short")

    def test_analyze_rejects_request_text_longer_than_5000_characters(self) -> None:
        response = self.client.post("/api/analyze", json={"request_text": "a" * 5001})

        self.assertEqual(response.status_code, 422)
        self.assertEqual(response.json()["detail"][0]["type"], "string_too_long")

    def test_analyze_rejects_non_string_request_text(self) -> None:
        response = self.client.post("/api/analyze", json={"request_text": 12345})

        self.assertEqual(response.status_code, 422)
        self.assertEqual(response.json()["detail"][0]["type"], "string_type")

    def test_analyze_strips_surrounding_request_text_whitespace(self) -> None:
        with self.no_gemini_environment(), patch(
            "backend.extractor._gemini_extract",
            side_effect=AssertionError("Gemini must not be called with a blank API key"),
        ):
            response = self.client.post(
                "/api/analyze", json={"request_text": "   Build a portal.   "}
            )

        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.json()["original_text"], "Build a portal.")

    def test_analyze_rejects_unknown_request_fields(self) -> None:
        response = self.client.post(
            "/api/analyze",
            json={"request_text": "Build a portal for our team.", "unexpected": True},
        )

        self.assertEqual(response.status_code, 422)
        self.assertEqual(response.json()["detail"][0]["type"], "extra_forbidden")

    def test_analyze_returns_safe_500_when_analysis_raises(self) -> None:
        with patch("backend.main.extract_request", side_effect=RuntimeError("internal test error")):
            response = self.client.post(
                "/api/analyze", json={"request_text": "Build a portal for our team."}
            )

        self.assertEqual(response.status_code, 500)
        self.assertEqual(
            response.json(),
            {"detail": "Analysis failed safely. Please retry the request."},
        )


if __name__ == "__main__":
    unittest.main()
