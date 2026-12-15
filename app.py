import streamlit as st

st.title("Aru Shubham Singh - Portfolio")
st.write("Testing if Streamlit is working...")

from flask import Flask, jsonify, render_template, request

app = Flask(__name__)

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
        {
            "category": "Operating Systems",
            "items": ["Linux"],
        },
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
        {
            "category": "Web Development",
            "items": ["React", "Node.js", "JSON"],
        },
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


@app.route("/")
def index():
    """Render the portfolio landing page with the Harborlux-style hero."""
    return render_template("index.html", profile=RESUME_DATA)


@app.route("/api/profile")
def api_profile():
    """Return the structured resume profile JSON."""
    return jsonify(RESUME_DATA)


@app.route("/api/contact", methods=["POST"])
def api_contact():
    """Validate an incoming contact inquiry payload."""
    data = request.get_json(silent=True) or {}
    name = (data.get("name") or "").strip()
    email = (data.get("email") or "").strip()
    message = (data.get("message") or "").strip()

    if not name or not email or not message:
        return (
            jsonify(
                {
                    "ok": False,
                    "error": "Please fill in your name, email, and message.",
                }
            ),
            400,
        )

    return jsonify(
        {
            "ok": True,
            "message": (
                f"Thank you, {name}. Your message has been recorded — you can also "
                f"reach Aru Shubham Singh directly at {RESUME_DATA['email']}."
            ),
        }
    )


# if __name__ == "__main__":
#     app.run(debug=True, host="127.0.0.1", port=5000)
