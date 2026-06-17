"""
Basic API tests for PhishGuard backend.
Run: pytest tests/ -v
"""
import pytest
from fastapi.testclient import TestClient
from unittest.mock import patch, MagicMock

# We patch DB before importing app
@pytest.fixture(scope="module")
def client():
    with patch("app.db.session.create_tables"):
        from main import app
        with TestClient(app) as c:
            yield c


def test_root(client):
    r = client.get("/")
    assert r.status_code == 200
    assert r.json()["name"] == "PhishGuard"


def test_health(client):
    r = client.get("/health")
    assert r.status_code == 200
    data = r.json()
    assert "status" in data
    assert "version" in data
    assert "model_loaded" in data


def test_analyze_text_phishing(client):
    payload = {
        "content": (
            "URGENT: Your account has been suspended! "
            "Click here immediately to verify your account and reset your password. "
            "Visit http://192.168.1.1/login?secure=true to reactivate now. "
            "Limited time offer — act now or lose access forever! Dear customer, "
            "we detected unauthorized access. Wire transfer required."
        ),
        "source": "paste",
    }
    r = client.post("/api/v1/analyze/text", json=payload)
    assert r.status_code == 200
    data = r.json()
    assert data["verdict"] in ("phishing", "legitimate")
    assert 0 <= data["risk_score"] <= 100
    assert 0 <= data["confidence"] <= 1
    assert data["risk_level"] in ("low", "medium", "high", "critical")
    assert "features" in data
    assert "indicators" in data
    assert "explanation" in data


def test_analyze_text_legitimate(client):
    payload = {
        "content": (
            "Hi John, just following up on our meeting from yesterday. "
            "Please find the agenda attached. Let me know if you have any questions. "
            "Best regards, Sarah"
        ),
        "source": "paste",
    }
    r = client.post("/api/v1/analyze/text", json=payload)
    assert r.status_code == 200
    data = r.json()
    assert data["verdict"] in ("phishing", "legitimate")


def test_analyze_text_too_short(client):
    r = client.post("/api/v1/analyze/text", json={"content": "hi", "source": "paste"})
    assert r.status_code == 422  # Pydantic validation


def test_analyze_file_txt(client):
    content = b"Hello, please verify your account by clicking here: http://bit.ly/fake"
    r = client.post(
        "/api/v1/analyze/file",
        files={"file": ("test.txt", content, "text/plain")},
    )
    assert r.status_code == 200


def test_analyze_file_bad_extension(client):
    r = client.post(
        "/api/v1/analyze/file",
        files={"file": ("test.docx", b"content", "application/octet-stream")},
    )
    assert r.status_code == 400


def test_history_list(client):
    r = client.get("/api/v1/history")
    assert r.status_code == 200
    data = r.json()
    assert "items" in data
    assert "total" in data


def test_history_not_found(client):
    r = client.get("/api/v1/history/nonexistent-id")
    assert r.status_code == 404


def test_dashboard_stats(client):
    r = client.get("/api/v1/dashboard/stats")
    assert r.status_code == 200
    data = r.json()
    assert "total_scans" in data
    assert "phishing_count" in data


def test_dashboard_charts(client):
    r = client.get("/api/v1/dashboard/charts?days=30")
    assert r.status_code == 200
    data = r.json()
    assert "time_series" in data
    assert "verdict_distribution" in data


def test_model_metrics(client):
    r = client.get("/api/v1/model/metrics")
    assert r.status_code == 200
    data = r.json()
    assert "accuracy" in data
    assert "confusion_matrix" in data
