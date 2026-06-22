def get_auth_token_and_client_id(client):
    client.post(
        "/api/auth/register",
        json={
            "firm_name": "Test Law Chambers",
            "name": "Jane Advocate",
            "email": "jane@testlaw.com",
            "password": "strongpassword123"
        }
    )
    response = client.post(
        "/api/auth/login",
        data={"username": "jane@testlaw.com", "password": "strongpassword123"}
    )
    token = response.json()["access_token"]
    headers = {"Authorization": f"Bearer {token}"}
    
    # Create client
    client_response = client.post(
        "/api/clients/",
        json={"name": "Client for Case", "phone": "12345", "email": "test@test.com"},
        headers=headers
    )
    return token, client_response.json()["id"]

def test_case_crud(client):
    token, client_id = get_auth_token_and_client_id(client)
    headers = {"Authorization": f"Bearer {token}"}

    # 1. Create Case
    create_response = client.post(
        "/api/cases/",
        json={
            "client_id": client_id,
            "case_number": "LC-2026-999",
            "case_title": "State vs. John Doe",
            "case_type": "Criminal",
            "court_name": "Supreme Court of India",
            "status": "active",
            "description": "Criminal appeal case"
        },
        headers=headers
    )
    assert create_response.status_code == 201
    case_data = create_response.json()
    assert case_data["case_title"] == "State vs. John Doe"
    assert case_data["client_id"] == client_id
    case_id = case_data["id"]

    # 2. Get Case Details
    get_response = client.get(f"/api/cases/{case_id}", headers=headers)
    assert get_response.status_code == 200
    assert get_response.json()["case_number"] == "LC-2026-999"
    # Ensure client relationship is eagerly loaded
    assert get_response.json()["client"]["id"] == client_id

    # 3. List Cases
    list_response = client.get("/api/cases/", headers=headers)
    assert list_response.status_code == 200
    assert len(list_response.json()) == 1

    # 4. Update Case
    update_response = client.put(
        f"/api/cases/{case_id}",
        json={
            "client_id": client_id,
            "case_number": "LC-2026-999-NEW",
            "case_title": "State vs. John Doe & Ors",
            "case_type": "Criminal",
            "court_name": "Supreme Court of India",
            "status": "pending",
            "description": "Updated criminal appeal case"
        },
        headers=headers
    )
    assert update_response.status_code == 200
    assert update_response.json()["case_number"] == "LC-2026-999-NEW"
    assert update_response.json()["status"] == "pending"

    # 5. Delete Case
    delete_response = client.delete(f"/api/cases/{case_id}", headers=headers)
    assert delete_response.status_code == 200
    assert delete_response.json()["status"] == "success"

    # 6. Verify Case is deleted
    get_gone_response = client.get(f"/api/cases/{case_id}", headers=headers)
    assert get_gone_response.status_code == 404
