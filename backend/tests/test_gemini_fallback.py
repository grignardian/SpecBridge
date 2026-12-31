"""Tests for Gemini integration boundaries using mocks only."""

from __future__ import annotations

import os
import unittest
from unittest.mock import patch

from backend.extractor import _parse_model_output, deterministic_extract, extract_request


class GeminiBoundaryTests(unittest.TestCase):
    """The provider is mocked so these tests consume no API credits."""

    def test_mocked_gemini_success_is_returned_without_a_second_attempt(self) -> None:
        expected = deterministic_extract("Build a portal.")

        with patch.dict(os.environ, {"GEMINI_API_KEY": "test-only-key"}, clear=False), patch(
            "backend.extractor._gemini_extract", return_value=expected
        ) as gemini:
            actual = extract_request("Build a portal.")

        self.assertIs(actual, expected)
        gemini.assert_called_once_with("Build a portal.")

    def test_two_mocked_gemini_failures_trigger_local_fallback(self) -> None:
        with patch.dict(os.environ, {"GEMINI_API_KEY": "test-only-key"}, clear=False), patch(
            "backend.extractor._gemini_extract",
            side_effect=[RuntimeError("first failure"), ValueError("second failure")],
        ) as gemini:
            actual = extract_request("Build a simple portal.")

        self.assertEqual(actual.items[0].status, "Unclear")
        self.assertEqual(actual.items[0].quote, "Build a simple portal.")
        self.assertEqual(gemini.call_count, 2)

    def test_model_output_gets_server_ids_and_invalid_related_ids_become_null(self) -> None:
        raw = (
            '{"items":[{"category":"deliverable","label":"Build a portal",'
            '"status":"Confirmed","quote":"Build a portal.","reason":"Stated"}],'
            '"vague_terms":[],"questions":[{"priority":"Low",'
            '"question":"Which provider?","related_item_id":"req-99"}]}'
        )

        extraction = _parse_model_output(raw)

        self.assertEqual(extraction.items[0].id, "req-1")
        self.assertFalse(extraction.items[0].quote_verified)
        self.assertEqual(extraction.questions[0].id, "q-1")
        self.assertIsNone(extraction.questions[0].related_item_id)

    def test_model_output_requires_all_three_arrays(self) -> None:
        with self.assertRaises(ValueError):
            _parse_model_output('{"items": [], "vague_terms": []}')


if __name__ == "__main__":
    unittest.main()
