def get_auth_token(client):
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
    return response.json()["access_token"]

def test_client_crud(client):
    token = get_auth_token(client)
    headers = {"Authorization": f"Bearer {token}"}

    # 1. Create client
    create_response = client.post(
        "/api/clients/",
        json={
            "name": "John Doe Client",
            "phone": "+919999999999",
            "email": "john.client@example.com",
            "address": "456, Street, City",
            "notes": "Important business client"
        },
        headers=headers
    )
    assert create_response.status_code == 201
    client_data = create_response.json()
    assert client_data["name"] == "John Doe Client"
    client_id = client_data["id"]

    # 2. Get client details
    get_response = client.get(f"/api/clients/{client_id}", headers=headers)
    assert get_response.status_code == 200
    assert get_response.json()["email"] == "john.client@example.com"

    # 3. List clients
    list_response = client.get("/api/clients/", headers=headers)
    assert list_response.status_code == 200
    assert len(list_response.json()) == 1

    # 4. Update client
    update_response = client.put(
        f"/api/clients/{client_id}",
        json={
            "name": "John Doe Modified",
            "phone": "+918888888888",
            "email": "john.client.new@example.com",
            "address": "789, Road, City",
            "notes": "Updated notes"
        },
        headers=headers
    )
    assert update_response.status_code == 200
    assert update_response.json()["name"] == "John Doe Modified"
    assert update_response.json()["phone"] == "+918888888888"

    # 5. Delete client
    delete_response = client.delete(f"/api/clients/{client_id}", headers=headers)
    assert delete_response.status_code == 200
    assert delete_response.json()["status"] == "success"

    # 6. Verify client is gone
    get_gone_response = client.get(f"/api/clients/{client_id}", headers=headers)
    assert get_gone_response.status_code == 404
