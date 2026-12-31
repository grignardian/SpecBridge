"""Unit tests for quote verification and deterministic missing checks."""

from __future__ import annotations

import unittest

from backend.missing_checklist import append_missing_checks
from backend.schemas import RequirementItem
from backend.verifier import quote_is_present, verify_items


def requirement(
    *,
    item_id: str = "req-1",
    status: str = "Confirmed",
    quote: str | None = "Build a portal.",
) -> RequirementItem:
    """Build the smallest valid requirement item for unit tests."""
    return RequirementItem(
        id=item_id,
        category="deliverable",
        label="Build a portal",
        status=status,
        quote=quote,
        quote_verified=False,
        reason="Test reason.",
    )


class QuoteVerificationTests(unittest.TestCase):
    def test_quote_matching_ignores_case_and_repeated_whitespace(self) -> None:
        self.assertTrue(quote_is_present("Build   A PORTAL.", "build a portal."))

    def test_quote_matching_rejects_blank_or_absent_quotes(self) -> None:
        self.assertFalse(quote_is_present("Build a portal.", None))
        self.assertFalse(quote_is_present("Build a portal.", ""))
        self.assertFalse(quote_is_present("Build a portal.", "Build a dashboard."))

    def test_unverified_confirmed_item_becomes_unclear(self) -> None:
        verified = verify_items("Build a portal.", [requirement(quote="Build a dashboard.")])

        self.assertEqual(verified[0].status, "Unclear")
        self.assertFalse(verified[0].quote_verified)
        self.assertTrue(verified[0].reason.startswith("Quote could not be verified"))

    def test_verified_quote_keeps_status_and_missing_item_loses_quote(self) -> None:
        items = [
            requirement(quote="Build a portal."),
            requirement(item_id="req-2", status="Missing", quote="Invented evidence."),
        ]

        verified = verify_items("Build a portal.", items)

        self.assertEqual(verified[0].status, "Confirmed")
        self.assertTrue(verified[0].quote_verified)
        self.assertEqual(verified[1].status, "Missing")
        self.assertIsNone(verified[1].quote)
        self.assertFalse(verified[1].quote_verified)


class MissingChecklistTests(unittest.TestCase):
    def test_empty_checklist_context_adds_six_standard_items_and_questions(self) -> None:
        items, questions = append_missing_checks("A focused internal tool.", [], [])

        self.assertEqual(
            [item.label for item in items],
            [
                "Exact delivery deadline",
                "Budget and scope limits",
                "Content and asset ownership",
                "Target users",
                "Acceptance criteria",
                "Third-party integrations",
            ],
        )
        self.assertEqual([item.id for item in items], [f"req-m{index}" for index in range(1, 7)])
        self.assertEqual([question.id for question in questions], [f"q-m{index}" for index in range(1, 7)])
        self.assertTrue(all(item.status == "Missing" for item in items))
        self.assertTrue(all(item.quote is None for item in items))
        self.assertEqual(
            [question.related_item_id for question in questions],
            [item.id for item in items],
        )

    def test_present_check_patterns_suppress_standard_missing_items(self) -> None:
        text = (
            "Launch by 2027. Budget is 5000. We will provide content. "
            "For patients. Acceptance criteria apply. Stripe integration is required."
        )

        items, questions = append_missing_checks(text, [], [])

        self.assertEqual(items, [])
        self.assertEqual(questions, [])

    def test_payments_and_sms_without_named_providers_add_provider_questions(self) -> None:
        items, questions = append_missing_checks(
            "The project needs payments and SMS notifications.", [], []
        )

        labels = [item.label for item in items]
        self.assertIn("Payment gateway provider", labels)
        self.assertIn("SMS provider", labels)
        self.assertEqual(
            [question.question for question in questions if question.related_item_id in {item.id for item in items}],
            [question.question for question in questions],
        )

    def test_named_payment_and_sms_providers_do_not_add_provider_questions(self) -> None:
        items, questions = append_missing_checks(
            "Use Stripe for payments and Twilio for SMS.", [], []
        )

        labels = [item.label for item in items]
        self.assertNotIn("Payment gateway provider", labels)
        self.assertNotIn("SMS provider", labels)
        self.assertEqual(len(items), 5)
        self.assertEqual(len(questions), 5)


if __name__ == "__main__":
    unittest.main()
