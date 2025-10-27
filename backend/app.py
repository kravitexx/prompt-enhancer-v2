from flask import Flask, request, jsonify
from flask_cors import CORS
from database import Database
from gemini_service import GeminiService

app = Flask(__name__)
CORS(app)  # Enable CORS for Chrome extension

# Initialize database
db = Database()


@app.route('/enhance', methods=['POST'])
def enhance_prompt():
    """
    Enhance a user's prompt using Gemini AI
    Expects: { "text": "user prompt", "apiKey": "gemini_api_key", "fullContext": "optional full text for context" }
    Returns: { "suggestions": ["suggestion1", "suggestion2", ...] }
    """
    try:
        data = request.get_json()
        user_text = data.get('text', '').strip()
        api_key = data.get('apiKey', '').strip()
        full_context = data.get('fullContext', '').strip() or None  # Optional for context-aware enhancement
        
        if not user_text:
            return jsonify({'error': 'No text provided'}), 400
        
        # API key is REQUIRED - no fallback!
        if not api_key:
            return jsonify({
                'error': 'No API key configured. Please add your Gemini API key in the extension Options page.'
            }), 400
        
        # Create Gemini service with user's API key (may raise ValueError if invalid)
        try:
            gemini_service = GeminiService(api_key)
            suggestions = gemini_service.generate_suggestions(user_text, full_context=full_context)
        except Exception as e:
            error_str = str(e).lower()
            # Check for common API key issues
            if 'api key' in error_str or 'invalid' in error_str or 'authentication' in error_str:
                return jsonify({
                    'error': 'Invalid API key. Please check your API key in the Options page or get a new one at https://aistudio.google.com/app/apikey'
                }), 401
            elif 'quota' in error_str or 'exhausted' in error_str or 'limit' in error_str:
                return jsonify({
                    'error': 'API quota exhausted. Please check your usage at https://aistudio.google.com/app/apikey or create a new API key.'
                }), 429
            else:
                # Re-raise unexpected errors
                raise
        
        return jsonify({'suggestions': suggestions}), 200
    
    except Exception as e:
        print(f"Error in /enhance: {str(e)}")
        return jsonify({'error': str(e)}), 500


@app.route('/sites', methods=['GET'])
def get_sites():
    """
    Get the list of approved sites for the user
    Returns: { "sites": ["site1", "site2", ...] }
    """
    try:
        sites = db.get_sites()
        return jsonify({'sites': sites}), 200
    
    except Exception as e:
        print(f"Error in GET /sites: {str(e)}")
        return jsonify({'error': str(e)}), 500


@app.route('/sites', methods=['POST'])
def save_sites():
    """
    Save the list of approved sites
    Expects: { "sites": ["site1", "site2", ...] }
    Returns: { "success": true }
    """
    try:
        data = request.get_json()
        sites = data.get('sites', [])
        
        db.save_sites(sites)
        
        return jsonify({'success': True}), 200
    
    except Exception as e:
        print(f"Error in POST /sites: {str(e)}")
        return jsonify({'error': str(e)}), 500


@app.route('/saved_prompts', methods=['GET'])
def get_saved_prompts():
    """
    Get all saved prompts
    Returns: { "prompts": [{"id": 1, "text": "prompt", "created_at": "..."}, ...] }
    """
    try:
        prompts = db.get_saved_prompts()
        return jsonify({'prompts': prompts}), 200
    
    except Exception as e:
        print(f"Error in GET /saved_prompts: {str(e)}")
        return jsonify({'error': str(e)}), 500


@app.route('/save_prompt', methods=['POST'])
def save_prompt():
    """
    Save a prompt to favorites
    Expects: { "text": "prompt text" }
    Returns: { "success": true, "id": 1 }
    """
    try:
        data = request.get_json()
        prompt_text = data.get('text', '').strip()
        
        if not prompt_text:
            return jsonify({'error': 'No text provided'}), 400
        
        prompt_id = db.save_prompt(prompt_text)
        
        return jsonify({'success': True, 'id': prompt_id}), 200
    
    except Exception as e:
        print(f"Error in POST /save_prompt: {str(e)}")
        return jsonify({'error': str(e)}), 500


@app.route('/delete_prompt', methods=['DELETE'])
def delete_prompt():
    """
    Delete a saved prompt
    Expects: { "id": 1 }
    Returns: { "success": true }
    """
    try:
        data = request.get_json()
        prompt_id = data.get('id')
        
        if not prompt_id:
            return jsonify({'error': 'No ID provided'}), 400
        
        db.delete_prompt(prompt_id)
        
        return jsonify({'success': True}), 200
    
    except Exception as e:
        print(f"Error in DELETE /delete_prompt: {str(e)}")
        return jsonify({'error': str(e)}), 500


@app.route('/health', methods=['GET'])
def health_check():
    """Health check endpoint"""
    return jsonify({'status': 'healthy'}), 200


@app.route('/test_api_key', methods=['POST'])
def test_api_key():
    """
    Test if a Gemini API key is valid
    Expects: { "apiKey": "gemini_api_key" }
    Returns: { "valid": true/false, "message": "..." }
    """
    try:
        data = request.get_json()
        api_key = data.get('apiKey', '').strip()
        
        if not api_key:
            return jsonify({'valid': False, 'message': 'No API key provided'}), 400
        
        # Test the API key with a simple request
        gemini_service = GeminiService(api_key)
        result = gemini_service.test_api_key()
        
        if result['valid']:
            return jsonify({'valid': True, 'message': 'API key is valid!'}), 200
        else:
            return jsonify({'valid': False, 'message': result['message']}), 200
    
    except Exception as e:
        print(f"Error in /test_api_key: {str(e)}")
        return jsonify({'valid': False, 'message': str(e)}), 500


if __name__ == '__main__':
    print("🚀 Starting Prompt Enhancer Backend...")
    print("📍 Server running at http://127.0.0.1:5000")
    app.run(host='127.0.0.1', port=5000, debug=True)
