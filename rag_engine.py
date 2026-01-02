import json
import logging

class RAGEngine:
    def __init__(self, data_path):
        self.data_path = data_path
        self.menu_items = self._load_data()

    def _load_data(self):
        try:
            with open(self.data_path, 'r') as f:
                return json.load(f)
        except Exception as e:
            logging.error(f"Error loading data: {e}")
            return []

    def retrieve(self, query):
        """
        Simple keyword-based retrieval.
        """
        query_words = query.lower().split()
        results = []
        
        for item in self.menu_items:
            score = 0
            # Check matches in different fields
            text_to_search = (item['name'] + " " + item['description'] + " " + " ".join(item['tags'])).lower()
            
            for word in query_words:
                if word in text_to_search:
                    score += 1
            
            if score > 0:
                results.append((score, item))
        
        # Sort by score descending
        results.sort(key=lambda x: x[0], reverse=True)
        return [item for score, item in results[:3]] # Return top 3

    def generate_response(self, query, retrieved_items):
        """
        Simulated generation using templates.
        """
        if not retrieved_items:
            return "I'm sorry, I couldn't find anything on our menu that matches your request. How about trying our popular Spicy Chicken Burger?"

        item_names = [item['name'] for item in retrieved_items]
        
        # Simple template logic
        intro = "Based on what you're looking for, I highly recommend checking out these items:\n\n"
        details = ""
        for item in retrieved_items:
            details += f"- **{item['name']}** (${item['price']}): {item['description']}\n"
        
        outro = "\nWould you like to add any of these to your cart?"
        
        return intro + details + outro

    def query(self, user_query):
        retrieved = self.retrieve(user_query)
        response = self.generate_response(user_query, retrieved)
        return response
