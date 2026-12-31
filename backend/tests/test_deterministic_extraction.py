"""Tests for the no-Gemini deterministic extraction path."""

from __future__ import annotations

import os
import unittest
from unittest.mock import patch

from backend.extractor import deterministic_extract, extract_request


class DeterministicExtractionTests(unittest.TestCase):
    """Tests for extraction behavior that is fully local and repeatable."""

    def test_blank_api_key_uses_local_extraction_without_calling_gemini(self) -> None:
        with patch.dict(os.environ, {"GEMINI_API_KEY": ""}, clear=False), patch(
            "backend.extractor._gemini_extract",
            side_effect=AssertionError("Gemini must not be called with a blank API key"),
        ):
            extraction = extract_request("Build a simple portal.")

        self.assertEqual(len(extraction.items), 1)
        self.assertEqual(extraction.items[0].status, "Unclear")
        self.assertEqual(extraction.items[0].quote, "Build a simple portal.")
        self.assertEqual([term.term for term in extraction.vague_terms], ["simple"])
        self.assertEqual(len(extraction.questions), 1)
        self.assertEqual(extraction.questions[0].related_item_id, "req-1")

    def test_normal_clauses_are_confirmed_and_later_clauses_are_features(self) -> None:
        extraction = deterministic_extract("Build a portal. Add search; support exports.")

        self.assertEqual([item.id for item in extraction.items], ["req-1", "req-2", "req-3"])
        self.assertEqual(
            [item.category for item in extraction.items],
            ["deliverable", "feature", "feature"],
        )
        self.assertEqual([item.status for item in extraction.items], ["Confirmed"] * 3)
        self.assertEqual(
            [item.quote for item in extraction.items],
            ["Build a portal.", "Add search", "support exports."],
        )
        self.assertTrue(all(item.quote_verified is False for item in extraction.items))

    def test_vague_terms_make_a_clause_unclear_and_create_medium_questions(self) -> None:
        extraction = deterministic_extract("Create a modern, clean dashboard.")

        self.assertEqual([term.term for term in extraction.vague_terms], ["modern", "clean"])
        self.assertEqual(extraction.items[0].status, "Unclear")
        self.assertEqual(extraction.items[0].category, "design")
        self.assertIn("modern", extraction.items[0].reason)
        self.assertEqual([question.priority for question in extraction.questions], ["Medium", "Medium"])
        self.assertEqual(
            [question.related_item_id for question in extraction.questions],
            ["req-1", "req-1"],
        )

    def test_only_first_eight_clauses_are_extracted_and_labels_are_limited_to_100_chars(self) -> None:
        clauses = [f"Requirement {index}." for index in range(1, 10)]
        long_clause = "A" * 120
        extraction = deterministic_extract(" ".join(clauses) + " " + long_clause)

        self.assertEqual(len(extraction.items), 8)
        self.assertEqual(extraction.items[-1].quote, "Requirement 8.")
        self.assertEqual(len(extraction.items[-1].label), len("Requirement 8"))

        long_extraction = deterministic_extract(long_clause)
        self.assertEqual(len(long_extraction.items[0].quote), 120)
        self.assertEqual(len(long_extraction.items[0].label), 100)

    def test_vague_matching_is_case_insensitive_and_does_not_match_partial_words(self) -> None:
        extraction = deterministic_extract("A MODERN solution; modernize the workflow.")

        self.assertEqual([term.term for term in extraction.vague_terms], ["modern"])
        self.assertEqual(extraction.items[0].status, "Unclear")
        self.assertEqual(extraction.items[1].status, "Confirmed")


if __name__ == "__main__":
    unittest.main()
