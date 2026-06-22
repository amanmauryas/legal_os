import datetime
from app.db.database import SessionLocal, engine, Base
from app.db.models import Firm, User, Client, Case, Hearing
from app.core.security import get_password_hash

def seed_db():
    # Make sure tables are created
    Base.metadata.create_all(bind=engine)

    db = SessionLocal()
    try:
        # Check if firm already exists
        default_firm = db.query(Firm).filter(Firm.name == "Apex Legal Chamber").first()
        if not default_firm:
            default_firm = Firm(
                name="Apex Legal Chamber",
                subscription_plan="premium"
            )
            db.add(default_firm)
            db.commit()
            db.refresh(default_firm)
            print(f"Created default firm: {default_firm.name} (ID: {default_firm.id})")
        
        # Check if super admin exists
        super_admin = db.query(User).filter(User.email == "superadmin@legalflow.com").first()
        if not super_admin:
            super_admin = User(
                name="System Super Admin",
                email="superadmin@legalflow.com",
                password_hash=get_password_hash("adminpassword"),
                role="super_admin",
                firm_id=None
            )
            db.add(super_admin)
            print("Created super admin: superadmin@legalflow.com")

        # Check if firm admin exists
        firm_admin = db.query(User).filter(User.email == "admin@apexlegal.com").first()
        if not firm_admin:
            firm_admin = User(
                name="Harish Salve",
                email="admin@apexlegal.com",
                password_hash=get_password_hash("adminpassword"),
                role="firm_admin",
                firm_id=default_firm.id
            )
            db.add(firm_admin)
            print("Created firm admin: admin@apexlegal.com")

        # Check if advocate exists
        advocate = db.query(User).filter(User.email == "advocate@apexlegal.com").first()
        if not advocate:
            advocate = User(
                name="Rohan Gupta",
                email="advocate@apexlegal.com",
                password_hash=get_password_hash("advocatepassword"),
                role="advocate",
                firm_id=default_firm.id
            )
            db.add(advocate)
            print("Created advocate user: advocate@apexlegal.com")

        db.commit()

        # Seed Clients if none exist
        if db.query(Client).filter(Client.firm_id == default_firm.id).count() == 0:
            client1 = Client(
                firm_id=default_firm.id,
                name="John Doe",
                phone="+919876543210",
                email="john.doe@example.com",
                address="102, Park Street, New Delhi",
                notes="Primary contact for corporate lease dispute."
            )
            client2 = Client(
                firm_id=default_firm.id,
                name="Priya Sharma",
                phone="+919812345678",
                email="priya.sharma@example.com",
                address="Sector 15, Gurugram, Haryana",
                notes="Client for family estate inheritance claim."
            )
            db.add(client1)
            db.add(client2)
            db.commit()
            db.refresh(client1)
            db.refresh(client2)
            print("Created mock clients")

            # Seed Cases
            case1 = Case(
                firm_id=default_firm.id,
                client_id=client1.id,
                case_number="LC/2026/089",
                case_title="John Doe vs. Realty Corp - Rent Dispute",
                case_type="Civil / Rent Dispute",
                court_name="Delhi High Court",
                status="active",
                description="Dispute regarding non-payment of lease rent and wrongful eviction attempt by landlord."
            )
            case2 = Case(
                firm_id=default_firm.id,
                client_id=client2.id,
                case_number="LC/2026/102",
                case_title="Sharma Family Estate Partition Suit",
                case_type="Property Law",
                court_name="Gurugram District Court",
                status="active",
                description="Partition suite for ancestral property distribution."
            )
            db.add(case1)
            db.add(case2)
            db.commit()
            db.refresh(case1)
            db.refresh(case2)
            print("Created mock cases")

            # Seed Hearings (Today, Tomorrow, and Next Week)
            today = datetime.datetime.now().replace(hour=10, minute=0, second=0, microsecond=0)
            tomorrow = today + datetime.timedelta(days=1)
            next_week = today + datetime.timedelta(days=4)

            h1 = Hearing(
                case_id=case1.id,
                hearing_date=today,
                remarks="Interim injunction arguments.",
                status="scheduled"
            )
            h2 = Hearing(
                case_id=case2.id,
                hearing_date=tomorrow,
                remarks="Filing of written statement by defendants.",
                status="scheduled"
            )
            h3 = Hearing(
                case_id=case1.id,
                hearing_date=next_week,
                remarks="Evidence recording of plaintiff.",
                status="scheduled"
            )
            db.add(h1)
            db.add(h2)
            db.add(h3)
            
            # Update case next hearing date
            case1.next_hearing_date = today
            case2.next_hearing_date = tomorrow

            db.commit()
            print("Created mock hearings")

    finally:
        db.close()

if __name__ == "__main__":
    print("Seeding database...")
    seed_db()
    print("Database seeding completed successfully!")
