from google import genai
from google.genai import types
import time


class GeminiService:
    def __init__(self, api_key):
        """
        Initialize Gemini client with user-provided API key
        
        Args:
            api_key (str): Gemini API key from user (REQUIRED)
        
        Raises:
            ValueError: If no API key is provided
        """
        if not api_key:
            raise ValueError("API key is required. Please configure your API key in the extension Options page.")
        
        # Initialize the Gemini client
        self.client = genai.Client(api_key=api_key)
        self.model = "gemini-2.0-flash-exp"  # Using latest model
        self.api_key = api_key
    
    def generate_suggestions(self, user_prompt, num_suggestions=5, full_context=None):
        """
        Generate enhanced prompt suggestions using Gemini AI
        
        Args:
            user_prompt (str): The text to enhance (selected portion or full text)
            num_suggestions (int): Number of suggestions to generate (default: 5)
            full_context (str, optional): Full text for context when enhancing a portion
        
        Returns:
            list: List of enhanced prompt suggestions
        """
        try:
            # Determine if we're doing context-aware enhancement
            is_partial_enhancement = full_context and full_context != user_prompt
            
            # DEBUG: Log what we're sending
            print(f"\n{'='*60}")
            print(f"ENHANCEMENT REQUEST:")
            print(f"  Mode: {'CONTEXT-AWARE (Enhance+)' if is_partial_enhancement else 'STANDARD (Enhance)'}")
            print(f"  User Prompt: '{user_prompt}'")
            if is_partial_enhancement:
                print(f"  Full Context: '{full_context}'")
            print(f"{'='*60}\n")
            
            if is_partial_enhancement:
                # Context-aware enhancement for selected portion
                system_instruction = f"""You are an expert prompt engineer. Your task is to improve a SPECIFIC PORTION of a user's prompt while maintaining coherence with the full context.

You will be given:
1. The FULL TEXT (for context)
2. The HIGHLIGHTED PORTION (to enhance)

Generate {num_suggestions} different enhanced versions of ONLY the highlighted portion that:
1. Are clearer and more specific
2. Fit seamlessly with the full context
3. Maintain the original intent of the highlighted portion
4. Use effective prompt engineering techniques
5. Can replace the highlighted portion without breaking the flow

Return ONLY the {num_suggestions} enhanced versions of the HIGHLIGHTED PORTION, one per line, without numbering or explanation.
Each suggestion should be a direct replacement for the highlighted text."""

                # Add timestamp to prevent caching
                timestamp = int(time.time() * 1000)  # milliseconds
                enhancement_request = f"""[Request ID: {timestamp}]

FULL TEXT (for context):
"{full_context}"

HIGHLIGHTED PORTION (to enhance):
"{user_prompt}"

Generate {num_suggestions} enhanced versions of the highlighted portion that will fit seamlessly into the full text:"""
            else:
                # Standard full-text enhancement
                system_instruction = f"""You are an expert prompt engineer. Your task is to improve and enhance user prompts for chatbot interactions.

Given a user's prompt, generate {num_suggestions} different enhanced versions that:
1. Are clearer and more specific
2. Provide better context
3. Use effective prompt engineering techniques
4. Maintain the user's original intent
5. Are more likely to get high-quality responses

Return ONLY the {num_suggestions} enhanced prompts, one per line, without numbering or explanation.
Each prompt should be complete and ready to use."""

                # Add timestamp to prevent caching
                timestamp = int(time.time() * 1000)  # milliseconds
                enhancement_request = f"""[Request ID: {timestamp}]

Original prompt: "{user_prompt}"

Generate {num_suggestions} enhanced versions:"""

            # Call Gemini API with configuration
            # NOTE: Higher temperature for more varied responses and prevent caching
            response = self.client.models.generate_content(
                model=self.model,
                contents=enhancement_request,
                config=types.GenerateContentConfig(
                    system_instruction=system_instruction,
                    temperature=1.0,  # Increased for more variation and less caching
                    top_p=0.95,
                    top_k=40,
                    max_output_tokens=2048,
                    candidate_count=1,  # Force single response generation
                )
            )
            
            # Parse the response
            suggestions_text = response.text.strip()
            
            # DEBUG: Log raw API response
            print(f"\n{'='*60}")
            print(f"API RESPONSE:")
            print(f"  Raw text: '{suggestions_text[:200]}...'")  # First 200 chars
            print(f"{'='*60}\n")
            
            # Split by newlines and filter out empty lines
            suggestions = [
                line.strip() 
                for line in suggestions_text.split('\n') 
                if line.strip() and not line.strip().startswith('#')
            ]
            
            # Remove numbering if present (e.g., "1. ", "1) ", etc.)
            cleaned_suggestions = []
            for suggestion in suggestions:
                # Remove common numbering patterns
                cleaned = suggestion
                for i in range(1, 10):
                    cleaned = cleaned.replace(f"{i}. ", "")
                    cleaned = cleaned.replace(f"{i}) ", "")
                    cleaned = cleaned.replace(f"{i}:", "")
                cleaned = cleaned.strip()
                if cleaned:
                    cleaned_suggestions.append(cleaned)
            
            # Ensure we have at least some suggestions
            if not cleaned_suggestions:
                return [user_prompt]  # Return original if parsing fails
            
            # Return up to num_suggestions
            return cleaned_suggestions[:num_suggestions]
        
        except Exception as e:
            print(f"Error generating suggestions: {str(e)}")
            # Return a fallback suggestion
            return [
                f"{user_prompt} (Please provide more details)",
                f"Can you help me with: {user_prompt}?",
                f"I need assistance with {user_prompt}. Here's what I'm trying to achieve:"
            ]
    
    def test_api_key(self):
        """
        Test if the API key is valid by making a simple request
        
        Returns:
            dict: {"valid": bool, "message": str}
        """
        try:
            # Make a minimal test request
            response = self.client.models.generate_content(
                model=self.model,
                contents="Hello",
                config=types.GenerateContentConfig(
                    max_output_tokens=10,
                )
            )
            
            # If we get here without exception, the API key is valid
            return {
                "valid": True,
                "message": "API key is valid and working!"
            }
        
        except Exception as e:
            error_message = str(e)
            
            # Provide user-friendly error messages
            if "API key not valid" in error_message or "invalid" in error_message.lower():
                return {
                    "valid": False,
                    "message": "Invalid API key. Please check and try again."
                }
            elif "quota" in error_message.lower():
                return {
                    "valid": False,
                    "message": "API key valid but quota exceeded. Try again later."
                }
            else:
                return {
                    "valid": False,
                    "message": f"Error: {error_message}"
                }
