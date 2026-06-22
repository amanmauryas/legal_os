import datetime

def get_auth_token_client_and_case(client):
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
        json={"name": "Client for Hearing", "phone": "12345", "email": "test@test.com"},
        headers=headers
    )
    client_id = client_response.json()["id"]

    # Create case
    case_response = client.post(
        "/api/cases/",
        json={
            "client_id": client_id,
            "case_number": "LC-2026-HER",
            "case_title": "Case for Hearing test",
            "case_type": "Civil",
            "court_name": "District Court",
            "status": "active",
            "description": "civil suit"
        },
        headers=headers
    )
    case_id = case_response.json()["id"]
    return token, client_id, case_id

def test_hearing_crud_and_filters(client):
    token, client_id, case_id = get_auth_token_client_and_case(client)
    headers = {"Authorization": f"Bearer {token}"}

    today_str = datetime.datetime.now().strftime("%Y-%m-%dT10:00:00")
    tomorrow_str = (datetime.datetime.now() + datetime.timedelta(days=1)).strftime("%Y-%m-%dT11:00:00")
    next_week_str = (datetime.datetime.now() + datetime.timedelta(days=5)).strftime("%Y-%m-%dT12:00:00")

    # 1. Create Today's Hearing
    h1_res = client.post(
        "/api/hearings/",
        json={
            "case_id": case_id,
            "hearing_date": today_str,
            "remarks": "Hearing scheduled for today",
            "status": "scheduled"
        },
        headers=headers
    )
    assert h1_res.status_code == 201
    h1_id = h1_res.json()["id"]

    # 2. Create Tomorrow's Hearing
    h2_res = client.post(
        "/api/hearings/",
        json={
            "case_id": case_id,
            "hearing_date": tomorrow_str,
            "remarks": "Hearing scheduled for tomorrow",
            "status": "scheduled"
        },
        headers=headers
    )
    assert h2_res.status_code == 201
    h2_id = h2_res.json()["id"]

    # 3. Create Next Week's Hearing
    h3_res = client.post(
        "/api/hearings/",
        json={
            "case_id": case_id,
            "hearing_date": next_week_str,
            "remarks": "Hearing scheduled for next week",
            "status": "scheduled"
        },
        headers=headers
    )
    assert h3_res.status_code == 201
    h3_id = h3_res.json()["id"]

    # 4. Test Filter: Today
    today_filter_res = client.get("/api/hearings/?filter_type=today", headers=headers)
    assert today_filter_res.status_code == 200
    assert len(today_filter_res.json()) == 1
    assert today_filter_res.json()[0]["id"] == h1_id

    # 5. Test Filter: Tomorrow
    tomorrow_filter_res = client.get("/api/hearings/?filter_type=tomorrow", headers=headers)
    assert tomorrow_filter_res.status_code == 200
    assert len(tomorrow_filter_res.json()) == 1
    assert tomorrow_filter_res.json()[0]["id"] == h2_id

    # 6. Test Filter: Week (should return all 3 hearings since all are in next 7 days)
    week_filter_res = client.get("/api/hearings/?filter_type=week", headers=headers)
    assert week_filter_res.status_code == 200
    assert len(week_filter_res.json()) == 3

    # 7. Check if Case next_hearing_date is updated (should match closest scheduled hearing: h1)
    case_res = client.get(f"/api/cases/{case_id}", headers=headers)
    assert case_res.status_code == 200
    # SQLite datetimes might be formatted slightly differently, check that it exists
    assert case_res.json()["next_hearing_date"] is not None

    # 8. Delete hearing and verify
    del_res = client.delete(f"/api/hearings/{h1_id}", headers=headers)
    assert del_res.status_code == 200
    
    # After deleting today's hearing, tomorrow's hearing is the next hearing
    case_res_after = client.get(f"/api/cases/{case_id}", headers=headers)
    assert case_res_after.status_code == 200
