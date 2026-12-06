
import json
from datetime import date, timedelta

from sqlalchemy.orm import Session

from .models import DeadlineItem, Notification


def seed_database(db: Session) -> None:
    """
    Add 30 fictional Karnataka demo notifications.
    Existing notification records are preserved.
    Missing notification and deadline records are inserted only once.
    """

    today = date.today()

    # Format:
    # id, title, category, district, authority, reference,
    # affected property/person, description, legal basis,
    # days until deadline, days since publication

    demo_data = [
        (
            "demo-land-nh275",
            "Preliminary Notification: NH-275 Road Expansion",
            "Land Acquisition",
            "Ramanagara",
            "Special Land Acquisition Officer, Ramanagara",
            "LAQ/NH-275/CR-18/2026-27",
            "Survey No. 42/1B, 43/2A, Kallalli Village",
            "Land parcels in Kallalli village are proposed for acquisition for a road expansion project. Affected landowners can verify their land records and submit objections within the stated period.",
            "RFCTLARR Act, 2013 - Demo objection notice",
            16, 44,
        ),
        (
            "demo-prop-bbmp",
            "Public Notice: E-Khata Verification and Property Tax Correction",
            "Property Notices",
            "Bengaluru Urban",
            "BBMP Revenue Department, East Zone",
            "BBMP/REV/E-KHATA/2026/884",
            "Property ID BBMP-W112-408/B, Ward 112",
            "Property owners are requested to verify their draft E-Khata details. Owners should check property measurements, ownership information and tax classification and submit corrections if required.",
            "BBMP Property Tax Circular - Demo notice",
            13, 17,
        ),
        (
            "demo-scholarship-ssp",
            "Post-Matric Scholarship 2026-27: Student Verification Notice",
            "Scholarships",
            "All Districts",
            "Department of Social Welfare, Karnataka",
            "SSP/POST-MATRIC/2026-27/N-12",
            "Eligible post-matric students",
            "Eligible students are requested to verify their scholarship application, bank account details, Aadhaar linking and college admission information before the deadline.",
            "State Scholarship Portal Circular - Demo notice",
            36, 24,
        ),
        (
            "demo-ration-ekyc",
            "PHH and Antyodaya Ration Card Member e-KYC Drive",
            "Ration Card",
            "Udupi",
            "Food, Civil Supplies and Consumer Affairs Department, Karnataka",
            "FCS/RC/EKYC/2026-109",
            "PHH and Antyodaya ration card households",
            "Ration card members with pending e-KYC are requested to visit a nearby Fair Price Shop with their Aadhaar details and complete biometric verification.",
            "NFSA and Karnataka Ration Card e-KYC - Demo notice",
            26, 12,
        ),
        (
            "demo-dev-drainage",
            "Public Development Notice: Storm Water Drain Project",
            "Public Development Projects",
            "Mysuru",
            "Mysuru City Corporation, Town Planning Wing",
            "MCC/TP/SWD/2026/331",
            "Katha No. 1102 to 1148, Ward 18",
            "A storm water drain and feeder road improvement project is proposed in Ward 18. Residents can inspect the proposed alignment and submit suggestions about access or utility connections.",
            "Karnataka Municipal Administration - Demo notice",
            45, 10,
        ),
        (
            "demo-scholarship-postmetric-dharwad",
            "Post-Matric Scholarship Application Verification",
            "Scholarships",
            "Dharwad",
            "Backward Classes Welfare Department",
            "BCWD/SCH/2026/201",
            "Eligible OBC college students",
            "Eligible students should check their application status and upload any pending academic or income documents.",
            "Scholarship Guidelines - Demo notice",
            20, 8,
        ),
        (
            "demo-scholarship-minority",
            "Minority Student Scholarship Document Submission",
            "Scholarships",
            "Belagavi",
            "Directorate of Minorities, Karnataka",
            "DOM/SCH/2026/318",
            "Eligible minority community students",
            "Applicants should verify their bank details, institution information and required supporting documents.",
            "Minority Welfare Scholarship Guidelines - Demo notice",
            18, 6,
        ),
        (
            "demo-land-mysuru-ringroad",
            "Land Acquisition Notice: Proposed Ring Road Development",
            "Land Acquisition",
            "Mysuru",
            "Special Land Acquisition Officer, Mysuru",
            "LAQ/MYS/RR/2026/045",
            "Survey No. 18/2, 19/1 and nearby parcels",
            "Certain land parcels are proposed for acquisition for a ring road development project. Landowners should verify survey details and submit representations if required.",
            "RFCTLARR Act, 2013 - Demo notice",
            30, 15,
        ),
        (
            "demo-land-hubballi",
            "Preliminary Land Acquisition Notice for Road Widening",
            "Land Acquisition",
            "Dharwad",
            "District Land Acquisition Office, Dharwad",
            "DLA/DWD/RW/2026/076",
            "Survey No. 55/3, 56/1, Navanagar",
            "The proposed road widening may affect selected land parcels. Owners are requested to verify boundaries and land classification.",
            "Land Acquisition Rules - Demo notice",
            25, 11,
        ),
        (
            "demo-ration-bengaluru",
            "Ration Card Member Details Correction Drive",
            "Ration Card",
            "Bengaluru Urban",
            "Food and Civil Supplies Department, Bengaluru",
            "FCS/BNU/RC/2026/410",
            "Ration card holders with incorrect member details",
            "Households can check their ration card member details and approach the designated service centre to request corrections.",
            "Karnataka Ration Card Services - Demo notice",
            21, 7,
        ),
        (
            "demo-ration-belgaum",
            "Ration Card Aadhaar Seeding Verification",
            "Ration Card",
            "Belagavi",
            "District Food and Civil Supplies Office, Belagavi",
            "FCS/BLG/SEED/2026/122",
            "Ration card households with pending Aadhaar seeding",
            "Beneficiaries should verify Aadhaar seeding status for all listed family members and resolve pending records.",
            "Public Distribution System Guidelines - Demo notice",
            28, 9,
        ),
        (
            "demo-pension-oldage",
            "Senior Citizen Pension Life Certificate Verification",
            "Pension Schemes",
            "Tumakuru",
            "Department of Revenue, Karnataka",
            "REV/PEN/TMK/2026/092",
            "Senior citizen pension beneficiaries",
            "Pension beneficiaries are requested to complete life certificate verification and check their bank account details.",
            "Social Security Pension Scheme - Demo notice",
            14, 5,
        ),
        (
            "demo-pension-widow",
            "Widow Pension Beneficiary Record Update",
            "Pension Schemes",
            "Hassan",
            "Taluk Social Security Pension Office, Hassan",
            "SSP/HAS/WP/2026/153",
            "Widow pension beneficiaries",
            "Beneficiaries should verify personal details, bank information and supporting documents to avoid payment delays.",
            "Social Security Pension Guidelines - Demo notice",
            22, 8,
        ),
        (
            "demo-pension-disability",
            "Disability Pension Document Verification",
            "Pension Schemes",
            "Shivamogga",
            "District Disability Welfare Office",
            "DDWO/SHI/2026/067",
            "Registered disability pension beneficiaries",
            "Registered beneficiaries should check the validity of their supporting documents and update any changed personal details.",
            "Disability Pension Scheme - Demo notice",
            19, 6,
        ),
        (
            "demo-housing-basava",
            "Basava Housing Scheme Beneficiary Document Verification",
            "Housing Schemes",
            "Ballari",
            "Rajiv Gandhi Housing Corporation, Karnataka",
            "RGHCL/BAS/2026/281",
            "Applicants under the Basava Housing Scheme",
            "Applicants should verify beneficiary details, income documents and land ownership records through the designated office.",
            "Housing Scheme Guidelines - Demo notice",
            32, 13,
        ),
        (
            "demo-housing-ashraya",
            "Ashraya Housing Scheme Application Status Notice",
            "Housing Schemes",
            "Koppal",
            "District Housing Office, Koppal",
            "DHO/KOP/ASH/2026/115",
            "Ashraya housing scheme applicants",
            "Applicants can check their application status and submit any pending documents requested by the housing office.",
            "Ashraya Housing Scheme - Demo notice",
            24, 10,
        ),
        (
            "demo-agri-crop",
            "Crop Survey and Farmer Land Record Verification",
            "Agriculture",
            "Haveri",
            "Department of Agriculture, Haveri",
            "AGR/HVR/CROP/2026/208",
            "Farmers registered for the seasonal crop survey",
            "Farmers are requested to verify crop details, cultivated area and land records in the seasonal crop survey.",
            "Karnataka Crop Survey Guidelines - Demo notice",
            17, 5,
        ),
        (
            "demo-agri-seeds",
            "Subsidised Seed Distribution Registration",
            "Agriculture",
            "Mandya",
            "Joint Director of Agriculture, Mandya",
            "AGR/MND/SEED/2026/143",
            "Eligible farmers in Mandya district",
            "Eligible farmers can check seed distribution details and submit required land and farmer registration documents.",
            "Agriculture Input Subsidy Guidelines - Demo notice",
            20, 7,
        ),
        (
            "demo-agri-irrigation",
            "Micro Irrigation Subsidy Application Notice",
            "Agriculture",
            "Chitradurga",
            "Department of Agriculture and Horticulture",
            "AGR/CTA/MI/2026/089",
            "Farmers applying for micro irrigation assistance",
            "Farmers interested in micro irrigation support should verify eligibility and submit the required application documents.",
            "Micro Irrigation Scheme Guidelines - Demo notice",
            27, 12,
        ),
        (
            "demo-employment-kaushalya",
            "Kaushalya Karnataka Skill Training Registration",
            "Employment",
            "Kalaburagi",
            "Department of Skill Development, Karnataka",
            "SDC/KLB/KK/2026/302",
            "Unemployed youth seeking skill training",
            "Eligible youth can register for available skill development programmes and check training centre details.",
            "Skill Development Programme - Demo notice",
            29, 9,
        ),
        (
            "demo-employment-apprentice",
            "Apprenticeship Registration and Candidate Verification",
            "Employment",
            "Bengaluru Urban",
            "District Employment Exchange, Bengaluru",
            "DEE/BLR/APP/2026/177",
            "Registered apprenticeship candidates",
            "Candidates should verify their profile, educational qualifications and contact details before the selection process.",
            "Apprenticeship Programme - Demo notice",
            15, 4,
        ),
        (
            "demo-certificate-income",
            "Income Certificate Application Document Verification",
            "Certificates",
            "Uttara Kannada",
            "Tahsildar Office, Karwar",
            "TAH/KWR/INC/2026/064",
            "Applicants with pending income certificate requests",
            "Applicants should check their application status and provide any missing income or residence documents.",
            "Karnataka Revenue Services - Demo notice",
            12, 4,
        ),
        (
            "demo-certificate-caste",
            "Caste Certificate Record Verification Notice",
            "Certificates",
            "Chikkamagaluru",
            "Taluk Office, Chikkamagaluru",
            "TAH/CKM/CST/2026/131",
            "Applicants seeking caste certificate services",
            "Applicants are requested to verify submitted details and respond to document verification requests.",
            "Karnataka Caste Certificate Service - Demo notice",
            23, 8,
        ),
        (
            "demo-certificate-residence",
            "Residence Certificate Application Update",
            "Certificates",
            "Kodagu",
            "Deputy Commissioner's Office, Kodagu",
            "DC/KDG/RES/2026/055",
            "Residence certificate applicants",
            "Applicants can check their application status and submit supporting address proof if requested.",
            "Karnataka Revenue Department - Demo notice",
            16, 6,
        ),
        (
            "demo-health-ayushman",
            "Ayushman Bharat Health Card Beneficiary Verification",
            "Health Schemes",
            "Vijayapura",
            "District Health and Family Welfare Office",
            "DHFWO/VJP/AB/2026/220",
            "Eligible Ayushman Bharat beneficiaries",
            "Eligible residents are requested to verify beneficiary details and check whether their health card information is correct.",
            "Ayushman Bharat Scheme - Demo notice",
            26, 9,
        ),
        (
            "demo-health-screening",
            "District Health Screening Camp Registration",
            "Health Schemes",
            "Chamarajanagar",
            "District Health and Family Welfare Department",
            "DHFWO/CHN/HC/2026/101",
            "Residents eligible for the district health screening camp",
            "Residents can contact their local health centre for screening camp registration and schedule information.",
            "District Health Programme - Demo notice",
            11, 3,
        ),
        (
            "demo-dev-road",
            "Public Notice: Village Road Improvement Project",
            "Public Development Projects",
            "Raichur",
            "Rural Development and Panchayat Raj Department",
            "RDPR/RCH/ROAD/2026/074",
            "Residents of selected villages in Raichur",
            "A village road improvement project is proposed. Residents can submit suggestions regarding road access and public utility concerns.",
            "Rural Development Programme - Demo notice",
            35, 14,
        ),
        (
            "demo-dev-water",
            "Drinking Water Pipeline Extension Public Notice",
            "Public Development Projects",
            "Bagalkot",
            "Rural Water Supply and Sanitation Department",
            "RWSS/BGT/WATER/2026/188",
            "Households along the proposed pipeline route",
            "A drinking water pipeline extension is proposed in selected areas. Residents can review the route and report access or connection concerns.",
            "Rural Water Supply Programme - Demo notice",
            31, 12,
        ),
        (
            "demo-property-tax-mangaluru",
            "Property Tax Assessment Review and Correction Notice",
            "Property Notices",
            "Dakshina Kannada",
            "Mangaluru City Corporation, Revenue Department",
            "MCC/REV/TAX/2026/244",
            "Residential and commercial property owners",
            "Property owners are requested to review the assessment details and contact the municipal revenue office if any property information is incorrect.",
            "Municipal Property Tax Rules - Demo notice",
            18, 7,
        ),
        (
            "demo-land-vijayapura",
            "Land Record Boundary Verification for Public Project",
            "Land Acquisition",
            "Vijayapura",
            "District Land Acquisition Office, Vijayapura",
            "DLA/VJP/PROJ/2026/119",
            "Survey No. 91/2, 92/1 and adjoining land parcels",
            "Landowners in the identified survey numbers should verify boundary and ownership records and submit representations if any details are incorrect.",
            "Land Acquisition Rules - Demo notice",
            33, 13,
        ),
    ]

    # Generic instructions in three languages.
    # Individual notification descriptions are currently English demo text.
    actions = {
        "en": [
            "Read the notification and verify whether it applies to you.",
            "Check the reference number and deadline.",
            "Contact the issuing office for confirmation before submitting documents.",
        ],
        "kn": [
            "ಅಧಿಸೂಚನೆಯನ್ನು ಓದಿ ಅದು ನಿಮಗೆ ಅನ್ವಯಿಸುತ್ತದೆಯೇ ಪರಿಶೀಲಿಸಿ.",
            "ಉಲ್ಲೇಖ ಸಂಖ್ಯೆ ಮತ್ತು ಕೊನೆಯ ದಿನಾಂಕವನ್ನು ಪರಿಶೀಲಿಸಿ.",
            "ದಾಖಲೆಗಳನ್ನು ಸಲ್ಲಿಸುವ ಮೊದಲು ಸಂಬಂಧಿತ ಕಚೇರಿಯನ್ನು ಸಂಪರ್ಕಿಸಿ.",
        ],
        "hi": [
            "सूचना पढ़ें और जाँचें कि क्या यह आप पर लागू होती है।",
            "संदर्भ संख्या और अंतिम तिथि जाँचें।",
            "दस्तावेज़ जमा करने से पहले संबंधित कार्यालय से पुष्टि करें।",
        ],
    }

    existing_ids = {
        row[0] for row in db.query(Notification.id).all()
    }

    notifications_by_id = {}

    for item in demo_data:
        (
            notice_id,
            title,
            category,
            district,
            authority,
            reference,
            affected,
            description,
            legal_basis,
            deadline_days,
            published_days_ago,
        ) = item

        publication_date = (
            today - timedelta(days=published_days_ago)
        ).isoformat()

        deadline_date = (
            today + timedelta(days=deadline_days)
        ).isoformat()

        # Keep the original notification if it already exists.
        existing_notice = db.query(Notification).filter(
            Notification.id == notice_id
        ).first()

        if existing_notice:
            notifications_by_id[notice_id] = existing_notice

            # Correct the old demo ration-card record if it exists.
            if notice_id == "demo-ration-ekyc":
                existing_notice.state = "Karnataka"
                existing_notice.district = "Udupi"
                existing_notice.issuing_authority = (
                    "Food, Civil Supplies and Consumer Affairs Department, Karnataka"
                )
                existing_notice.official_source_url = "https://karnataka.gov.in/"

            continue

        notice = Notification(
            id=notice_id,
            title_en=title,
            title_kn=title,
            title_hi=title,
            category=category,
            state="Karnataka",
            district=district,
            issuing_authority=authority,
            publication_date=publication_date,
            reference_number=reference,
            survey_or_property_no=affected,
            official_source_url="https://karnataka.gov.in/",
            deadline_date=deadline_date,
            legal_basis=legal_basis,
            simple_en=description,
            simple_kn=description,
            simple_hi=description,
            affected_en=affected,
            affected_kn=affected,
            affected_hi=affected,
            actions_json=json.dumps(actions, ensure_ascii=False),
            raw_excerpt=(
                f"FICTIONAL DEMO NOTICE. Reference: {reference}. "
                f"Authority: {authority}. This is sample data for Civora AI testing."
            ),
            is_demo=True,
            is_saved=notice_id in {
                "demo-land-nh275",
                "demo-scholarship-ssp",
            },
        )

        db.add(notice)
        notifications_by_id[notice_id] = notice

    # Make newly added notifications available for deadline creation.
    db.flush()

    existing_deadline_ids = {
        row[0] for row in db.query(DeadlineItem.notification_id).all()
    }

    for item in demo_data:
        (
            notice_id,
            title,
            category,
            district,
            authority,
            reference,
            affected,
            description,
            legal_basis,
            deadline_days,
            published_days_ago,
        ) = item

        if notice_id in existing_deadline_ids:
            continue

        deadline_date = (
            today + timedelta(days=deadline_days)
        ).isoformat()

        db.add(
            DeadlineItem(
                notification_id=notice_id,
                title=f"{category}: {title}",
                deadline_date=deadline_date,
                legal_basis=legal_basis,
                reminder_channel="App Alert + SMS",
                reminder_days_before=7,
                is_saved=True,
            )
        )

    db.commit()

    print(
        f"Civora AI demo seeding completed. "
        f"{len(demo_data)} demo notification records processed."
    )
