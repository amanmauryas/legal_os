def test_register_firm_admin(client):
    response = client.post(
        "/api/auth/register",
        json={
            "firm_name": "Test Law Chambers",
            "name": "Jane Advocate",
            "email": "jane@testlaw.com",
            "password": "strongpassword123"
        }
    )
    assert response.status_code == 201
    data = response.json()
    assert data["email"] == "jane@testlaw.com"
    assert data["role"] == "firm_admin"
    assert "id" in data
    assert "firm_id" in data

def test_register_existing_email(client):
    # Register once
    client.post(
        "/api/auth/register",
        json={
            "firm_name": "Test Law Chambers",
            "name": "Jane Advocate",
            "email": "jane@testlaw.com",
            "password": "strongpassword123"
        }
    )
    # Register again with same email
    response = client.post(
        "/api/auth/register",
        json={
            "firm_name": "Another Law Chambers",
            "name": "Jane Second",
            "email": "jane@testlaw.com",
            "password": "anotherpassword"
        }
    )
    assert response.status_code == 400
    assert response.json()["detail"] == "A user with this email address already exists."

def test_login_and_me(client):
    # Register
    client.post(
        "/api/auth/register",
        json={
            "firm_name": "Test Law Chambers",
            "name": "Jane Advocate",
            "email": "jane@testlaw.com",
            "password": "strongpassword123"
        }
    )
    
    # Login via OAuth2 Form URL-encoded
    response = client.post(
        "/api/auth/login",
        data={
            "username": "jane@testlaw.com",
            "password": "strongpassword123"
        }
    )
    assert response.status_code == 200
    data = response.json()
    assert "access_token" in data
    assert data["token_type"] == "bearer"
    assert data["role"] == "firm_admin"
    assert data["user_name"] == "Jane Advocate"

    token = data["access_token"]

    # Test me endpoint with bearer token
    response_me = client.get(
        "/api/auth/me",
        headers={"Authorization": f"Bearer {token}"}
    )
    assert response_me.status_code == 200
    me_data = response_me.json()
    assert me_data["email"] == "jane@testlaw.com"
    assert me_data["role"] == "firm_admin"
