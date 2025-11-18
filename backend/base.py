from flask import Flask, request, jsonify
import roadmap
import quiz
import generativeResources
from flask_cors import CORS
import os
from dotenv import load_dotenv

# Load environment variables
load_dotenv()

app = Flask(__name__)  # Changed from 'api' to 'app'
CORS(app)


@app.route("/", methods=["GET"])
def home():
    return {"message": "SkillQuest API is running!", "status": "healthy"}


@app.route("/api/roadmap", methods=["POST"])
def get_roadmap():
    try:
        req = request.get_json()
        print("Roadmap request:", req)

        response_body = roadmap.create_roadmap(
            topic=req.get("topic", "Machine Learning"),
            time=req.get("time", "4 weeks"),
            knowledge_level=req.get("knowledge_level", "Absolute Beginner"),
        )

        return response_body
    except Exception as e:
        print(f"❌ Roadmap error: {e}")
        return {"error": str(e)}, 500


@app.route("/api/quiz", methods=["POST", "OPTIONS"])  # Added OPTIONS for CORS
def get_quiz_endpoint():  # Changed function name to avoid conflicts
    if request.method == "OPTIONS":
        return "", 200

    try:
        req = request.get_json()
        print("📋 Raw quiz request data:", req)

        course = req.get("course")
        topic = req.get("topic")
        subtopic = req.get("subtopic")
        description = req.get("description")

        print(f"📝 Parsed quiz data:")
        print(f"   Course: {course}")
        print(f"   Topic: {topic}")
        print(f"   Subtopic: {subtopic}")
        print(f"   Description: {description}")

        # Check for missing fields
        missing_fields = []
        if not course:
            missing_fields.append("course")
        if not topic:
            missing_fields.append("topic")
        if not subtopic:
            missing_fields.append("subtopic")
        if not description:
            missing_fields.append("description")

        if missing_fields:
            error_msg = f"❌ Missing required fields: {', '.join(missing_fields)}"
            print(error_msg)
            return jsonify({
                "questions": [],
                "error": f"Required fields not provided: {', '.join(missing_fields)}"
            }), 400

        # Check if API key exists
        api_key = os.environ.get("GEMINI_API_KEY")
        if not api_key:
            print("❌ GEMINI_API_KEY not found in environment variables!")
            return jsonify({
                "questions": [
                    {
                        "question": f"What is a key concept in {topic}?",
                        "options": [
                            f"Core principle of {subtopic}",
                            "Unrelated concept A",
                            "Unrelated concept B",
                            "Unrelated concept C"
                        ],
                        "answerIndex": 0,
                        "reason": f"This is a fundamental concept in {subtopic} within {topic}."
                    }
                ],
                "error": "API key not configured - using sample question"
            })

        print(f"✅ All fields provided and API key found, getting quiz...")
        print(f"🔑 API key: {api_key[:10]}...")

        response_body = quiz.get_quiz(course, topic, subtopic, description)

        print("🔍 EXACT response from quiz.py:")
        print("Type:", type(response_body))
        print("Content:", response_body)

        # Make sure we're returning proper JSON
        if isinstance(response_body, dict):
            if "questions" in response_body:
                print(f"✅ Found {len(response_body['questions'])} questions")
            else:
                print("❌ No 'questions' key in response!")
                response_body["questions"] = []

        return jsonify(response_body)

    except Exception as e:
        print(f"❌ Quiz endpoint error: {e}")
        import traceback
        traceback.print_exc()

        # Return fallback questions on error
        return jsonify({
            "questions": [
                {
                    "question": "Sample question due to server error?",
                    "options": [
                        "This is a sample question",
                        "Server had an error",
                        "Check backend logs",
                        "API might be down"
                    ],
                    "answerIndex": 0,
                    "reason": "This is a fallback question due to server error."
                }
            ],
            "error": f"Server error: {str(e)}"
        })


@app.route("/api/translate", methods=["POST"])
def get_translations():
    try:
        req = request.get_json()

        text = req.get("textArr")
        toLang = req.get("toLang")

        print(f"Translating to {toLang}: {text}")
        # translated_text = translate.translate_text_arr(text_arr=text, target=toLang)
        # return translated_text
        return {"error": "Translation service not implemented"}, 501
    except Exception as e:
        print(f"❌ Translation error: {e}")
        return {"error": str(e)}, 500


@app.route("/api/generate-resource", methods=["POST"])
def generative_resource():
    try:
        req = request.get_json()
        req_data = {
            "course": False,
            "knowledge_level": False,
            "description": False,
            "time": False,
        }
        for key in req_data.keys():
            req_data[key] = req.get(key)
            if not req_data[key]:
                return jsonify({"error": "Required Fields not provided"}), 400

        print(f"generative resources for {req_data['course']}")
        resources = generativeResources.generate_resources(**req_data)
        return jsonify(resources)
    except Exception as e:
        print(f"❌ Generate resource error: {e}")
        return jsonify({"error": str(e)}), 500


# Health check endpoint
@app.route("/api/health", methods=["GET"])
def health_check():
    api_key = os.environ.get("GEMINI_API_KEY")
    return jsonify({
        "status": "healthy",
        "api_key_configured": bool(api_key),
        "api_key_preview": api_key[:10] + "..." if api_key else None,
        "routes": [
            "/api/health",
            "/api/quiz",
            "/api/roadmap",
            "/api/generate-resource"
        ]
    })


# Debug endpoint to check environment
@app.route("/api/debug", methods=["GET"])
def debug_info():
    return jsonify({
        "environment_variables": {
            "GEMINI_API_KEY": "✅ Present" if os.environ.get("GEMINI_API_KEY") else "❌ Missing",
        },
        "quiz_module": "✅ Imported" if 'quiz' in globals() else "❌ Not imported"
    })


if __name__ == "__main__":
    # Check environment on startup
    print("🚀 Starting Flask server...")
    api_key = os.environ.get("GEMINI_API_KEY")
    if api_key:
        print(f"✅ GEMINI_API_KEY found: {api_key[:10]}...")
    else:
        print("❌ GEMINI_API_KEY not found! Please check your .env file")
        print("📁 Make sure .env file is in the same directory as base.py")
        print("🔑 .env should contain: GEMINI_API_KEY=your_actual_key_here")

    print("🌐 Available endpoints:")
    print("   GET  http://localhost:5000/")
    print("   GET  http://localhost:5000/api/health")
    print("   POST http://localhost:5000/api/quiz")
    print("   POST http://localhost:5000/api/roadmap")

    app.run(debug=True, host="0.0.0.0", port=5000)
