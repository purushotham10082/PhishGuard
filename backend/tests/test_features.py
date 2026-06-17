"""Unit tests for feature extraction."""
import pytest
from app.services.feature_extractor import extract_features


PHISHING_EMAIL = """
From: security@paypal-secure.tk
Subject: URGENT: Verify Your Account Now

Dear Customer,

Your PayPal account has been suspended due to unauthorized access.
Click here immediately: http://192.168.1.1/verify?user=123
Or visit: http://bit.ly/paypal-secure

Act NOW or lose access FOREVER! FREE verification available.
Wire transfer required to reactivate. CLICK HERE to reset your password.
"""

LEGIT_EMAIL = """
From: john@company.com
Subject: Project update

Hi team,

Just a quick update on the project timeline.
We'll be meeting Thursday at 2pm.

Best,
John
"""


def test_phishing_features():
    f = extract_features(PHISHING_EMAIL)
    assert f.url_count >= 2
    assert f.suspicious_url_count >= 1
    assert f.keyword_count >= 1
    assert f.sender_domain == "paypal-secure.tk"
    assert f.subject == "URGENT: Verify Your Account Now"


def test_legit_features():
    f = extract_features(LEGIT_EMAIL)
    assert f.keyword_count == 0
    assert f.suspicious_url_count == 0
    assert f.sender_domain == "company.com"


def test_url_extraction():
    text = "Visit http://example.com and https://test.org for details"
    f = extract_features(text)
    assert f.url_count == 2


def test_html_detection():
    html = "<html><body><p>Click <a href='http://bit.ly/fake'>here</a></p></body></html>"
    f = extract_features(html)
    assert f.has_html is True


def test_attachment_detection():
    eml = "Content-Disposition: attachment; filename=malware.exe\n\nBody text here for testing"
    f = extract_features(eml)
    assert f.has_attachments is True


def test_capital_ratio():
    text = "EVERYTHING IS URGENT AND IMPORTANT AND YOU MUST ACT NOW IMMEDIATELY"
    f = extract_features(text)
    assert f.capital_ratio > 0.5
