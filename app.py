import base64
import mimetypes
from pathlib import Path

import streamlit as st
from jinja2 import Environment, FileSystemLoader, select_autoescape


BASE_DIR = Path(__file__).resolve().parent
STATIC_DIR = BASE_DIR / "static"

mimetypes.add_type("image/webp", ".webp")

RESUME_DATA = {
    "name": "Aru Shubham Singh",
    "wordmark": "ARU SHUBHAM SINGH",
    "hero_kicker": "AI Engineer & B.Tech Student",
    "hero_word": "Shubham",
    "phone": "7067924565",
    "email": "ashubham701080@gmail.com",
    "location": "Allahabad, Uttar Pradesh – 211010",
    "location_short": "Allahabad",
    "summary": (
        "AI Engineer and B.Tech student with hands-on experience in Python development, "
        "Artificial Intelligence, Machine Learning, Deep Learning, Data Science, and "
        "blockchain security. Built AI-powered solutions such as a healthcare chatbot "
        "concept for the Smart India Hackathon, demonstrating team collaboration and "
        "technical communication. Developed and deployed projects using React and "
        "Node.js, with a focus on problem-solving and applying technical expertise to "
        "real-world challenges."
    ),
    "education": [
        {
            "institution": "United College of Engineering and Research",
            "credential": "Bachelor of Technology",
            "year": "2024",
            "score": None,
        },
        {
            "institution": "Kendriya Vidyalaya Dewas (M.P.)",
            "credential": "Intermediate",
            "year": "2024",
            "score": "83%",
        },
        {
            "institution": "Kendriya Vidyalaya Bhopal (M.P.)",
            "credential": "High School",
            "year": "2022",
            "score": "91%",
        },
    ],
    "projects": [
        {
            "title": "Nimbus Predict – Flood and Heatwave Risk Prediction",
            "stack": ["Python", "Scikit-learn", "Streamlit"],
            "description": (
                "Built and deployed an ML web app predicting flood and heatwave risk by "
                "state and city, using separate Random Forest models."
            ),
        },
        {
            "title": "ISL Understanding Website (Smart India Hackathon)",
            "stack": ["AI", "Web Development"],
            "description": (
                "Contributed to a website that converts Indian Sign Language gestures into "
                "text to bridge communication gaps."
            ),
        },
        {
            "title": "Railway Delay Prediction",
            "stack": ["Python", "Pandas", "Scikit-learn", "Flask"],
            "description": (
                "Developed an ML prototype predicting train delays with a Flask backend "
                "and web frontend."
            ),
        },
    ],
    "skills": [
        {
            "category": "Programming Languages",
            "items": ["Python", "Java", "C", "JavaScript"],
        },
        {"category": "Operating Systems", "items": ["Linux"]},
        {
            "category": "Frameworks & Tools",
            "items": ["React", "Node.js", "JSON", "Tableau"],
        },
        {
            "category": "AI & Data Science",
            "items": [
                "Artificial Intelligence",
                "Machine Learning",
                "Deep Learning",
                "Data Analytics",
                "Blockchain",
                "Cybersecurity",
            ],
        },
        {"category": "Web Development", "items": ["React", "Node.js", "JSON"]},
        {
            "category": "Hackathon Participation",
            "items": ["Smart India Hackathon", "Uhack"],
        },
        {
            "category": "Soft Skills",
            "items": [
                "Problem Solving",
                "Technical Communication",
                "Team Collaboration",
            ],
        },
    ],
    "certifications": [
        {
            "title": "CyberSecurity",
            "description": (
                "Securing applications and blockchain systems through vulnerability "
                "assessment, encryption, and secure coding practices."
            ),
        },
        {
            "title": "Artificial Intelligence and Machine Learning",
            "description": "Practical Implementation of AI tools and ML models",
        },
        {
            "title": "Google AI Essentials",
            "description": (
                "Completed Google AI Essentials, gaining foundational knowledge of AI, "
                "Prompt Engineering, and Responsible AI."
            ),
        },
        {
            "title": "Data Analytics Job Simulation by Deloitte",
            "description": (
                "Completed a virtual data analytics internship covering data cleaning, "
                "analysis, visualization, and business insight reporting to support "
                "data-driven decision-making."
            ),
        },
    ],
    "leadership": [
        (
            "Engaged in college-level activities that fostered teamwork and motivation "
            "to pursue further technical challenges."
        ),
        (
            "Interested in connecting and inventing combinations of electromechanical "
            "and computer-related devices as well as Machine Learning and AI field"
        ),
        "Personal Details: Gender: Male.",
    ],
}


def static_url(endpoint: str, filename: str) -> str:
    if endpoint != "static":
        raise ValueError(f"Unsupported template endpoint: {endpoint}")
    asset_path = (STATIC_DIR / filename).resolve()
    if asset_path.is_relative_to(STATIC_DIR.resolve()) and asset_path.is_file():
        mime_type, _ = mimetypes.guess_type(str(asset_path))
        mime_type = mime_type or "application/octet-stream"
        encoded = base64.b64encode(asset_path.read_bytes()).decode("ascii")
        return f"data:{mime_type};base64,{encoded}"
    return f"/app/static/{filename}"


template_environment = Environment(
    loader=FileSystemLoader(BASE_DIR / "templates"),
    autoescape=select_autoescape(("html", "xml")),
)
template_environment.globals["url_for"] = static_url


@st.cache_data(show_spinner=False)
def build_portfolio_html() -> str:
    inline_css = (STATIC_DIR / "css" / "style.css").read_text(encoding="utf-8")
    inline_main_js = (STATIC_DIR / "js" / "main.js").read_text(encoding="utf-8")
    inline_scrapbook_js = (STATIC_DIR / "js" / "scrapbook.js").read_text(encoding="utf-8")
    template = template_environment.get_template("index.html")
    return template.render(
        profile=RESUME_DATA,
        inline_css=inline_css,
        inline_main_js=inline_main_js,
        inline_scrapbook_js=inline_scrapbook_js,
    )


def main() -> None:
    st.set_page_config(
        page_title="Aru Shubham Singh — Portfolio",
        page_icon="📓",
        layout="wide",
        initial_sidebar_state="collapsed",
    )
    st.markdown(
        """
        <style>
        html, body, [data-testid="stAppViewContainer"], [data-testid="stMain"] {
            height: 100dvh !important;
            overflow: hidden !important;
            margin: 0 !important;
            padding: 0 !important;
        }
        [data-testid="stHeader"],
        [data-testid="stToolbar"],
        [data-testid="stDecoration"],
        [data-testid="stStatusWidget"],
        footer {
            display: none !important;
        }
        [data-testid="stMainBlockContainer"] {
            max-width: none !important;
            padding: 0 !important;
            margin: 0 !important;
            height: 100dvh !important;
        }
        [data-testid="stVerticalBlock"] {
            gap: 0 !important;
        }
        [data-testid="stElementContainer"]:has(> [data-testid="stMarkdownContainer"]) {
            display: none !important;
        }
        [data-testid="stElementContainer"]:has(iframe),
        [data-testid="stElementContainer"]:has(iframe) > div,
        [data-testid="stIFrame"],
        [data-testid="stIFrame"] > iframe,
        iframe {
            width: 100% !important;
            height: 100dvh !important;
            min-height: 100dvh !important;
            border: 0 !important;
            margin: 0 !important;
            padding: 0 !important;
            display: block !important;
        }
        </style>
        """,
        unsafe_allow_html=True,
    )

    portfolio_html = build_portfolio_html()
    if hasattr(st, "iframe"):
        st.iframe(portfolio_html, width="stretch", height=900)
    else:
        import streamlit.components.v1 as components

        components.html(portfolio_html, height=900, scrolling=True)


if __name__ == "__main__":
    main()
