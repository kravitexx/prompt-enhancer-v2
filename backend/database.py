import sqlite3
from datetime import datetime


class Database:
    def __init__(self, db_path='prompt_enhancer.db'):
        """Initialize database connection and create tables if they don't exist"""
        self.db_path = db_path
        self._create_tables()
    
    def _get_connection(self):
        """Get a database connection"""
        return sqlite3.connect(self.db_path)
    
    def _create_tables(self):
        """Create necessary database tables"""
        conn = self._get_connection()
        cursor = conn.cursor()
        
        # Create sites table
        cursor.execute('''
            CREATE TABLE IF NOT EXISTS sites (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                url TEXT NOT NULL UNIQUE,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        ''')
        
        # Create saved_prompts table
        cursor.execute('''
            CREATE TABLE IF NOT EXISTS saved_prompts (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                text TEXT NOT NULL,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        ''')
        
        # Insert default sites if table is empty
        cursor.execute('SELECT COUNT(*) FROM sites')
        if cursor.fetchone()[0] == 0:
            default_sites = [
                'https://chatgpt.com/',
                'https://gemini.google.com/',
                'https://claude.ai/',
                'https://www.perplexity.ai/'
            ]
            for site in default_sites:
                cursor.execute('INSERT INTO sites (url) VALUES (?)', (site,))
        
        conn.commit()
        conn.close()
    
    def get_sites(self):
        """Get all approved sites"""
        conn = self._get_connection()
        cursor = conn.cursor()
        
        cursor.execute('SELECT url FROM sites ORDER BY id')
        sites = [row[0] for row in cursor.fetchall()]
        
        conn.close()
        return sites
    
    def save_sites(self, sites):
        """Save a list of approved sites (replaces existing)"""
        conn = self._get_connection()
        cursor = conn.cursor()
        
        # Clear existing sites
        cursor.execute('DELETE FROM sites')
        
        # Insert new sites
        for site in sites:
            cursor.execute('INSERT INTO sites (url) VALUES (?)', (site,))
        
        conn.commit()
        conn.close()
    
    def get_saved_prompts(self):
        """Get all saved prompts"""
        conn = self._get_connection()
        cursor = conn.cursor()
        
        cursor.execute('''
            SELECT id, text, created_at 
            FROM saved_prompts 
            ORDER BY created_at DESC
        ''')
        
        prompts = [
            {
                'id': row[0],
                'text': row[1],
                'created_at': row[2]
            }
            for row in cursor.fetchall()
        ]
        
        conn.close()
        return prompts
    
    def save_prompt(self, text):
        """Save a prompt and return its ID"""
        conn = self._get_connection()
        cursor = conn.cursor()
        
        cursor.execute('INSERT INTO saved_prompts (text) VALUES (?)', (text,))
        prompt_id = cursor.lastrowid
        
        conn.commit()
        conn.close()
        
        return prompt_id
    
    def delete_prompt(self, prompt_id):
        """Delete a saved prompt by ID"""
        conn = self._get_connection()
        cursor = conn.cursor()
        
        cursor.execute('DELETE FROM saved_prompts WHERE id = ?', (prompt_id,))
        
        conn.commit()
        conn.close()
