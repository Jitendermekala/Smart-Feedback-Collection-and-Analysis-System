from flask import Blueprint, request, jsonify
from vaderSentiment.vaderSentiment import SentimentIntensityAnalyzer
from models import db, Feedback, User

feedback_bp = Blueprint('feedback', __name__)
analyzer = SentimentIntensityAnalyzer()

def analyze_sentiment(text, rating):
    """
    Analyze sentiment based on BOTH text and rating
    Rating takes priority:
    - 1-2 stars = negative
    - 3 stars = neutral
    - 4-5 stars = positive
    If rating is neutral (3 stars), use text analysis as secondary factor
    """
    # Primary: Rating-based sentiment
    if rating <= 2:
        return 'negative'
    elif rating >= 4:
        return 'positive'
    elif rating == 3:
        # For 3 stars, check text sentiment
        scores = analyzer.polarity_scores(text)
        compound = scores['compound']
        
        # If text is strongly positive/negative, adjust
        if compound >= 0.5:  # Very positive text
            return 'positive'
        elif compound <= -0.5:  # Very negative text
            return 'negative'
        else:  # Otherwise keep as neutral
            return 'neutral'
    
    # Fallback to text-only analysis
    scores = analyzer.polarity_scores(text)
    compound = scores['compound']
    if compound >= 0.05:
        return 'positive'
    elif compound <= -0.05:
        return 'negative'
    else:
        return 'neutral'

@feedback_bp.route('/api/feedback/guest', methods=['POST', 'OPTIONS'])
def guest_feedback():
    if request.method == 'OPTIONS':
        return '', 200
    
    try:
        data = request.get_json()
        
        if not data.get('category') or not data.get('message') or not data.get('rating'):
            return jsonify({'error': 'Missing required fields'}), 400
        
        # Pass BOTH message and rating to sentiment analysis
        sentiment = analyze_sentiment(data['message'], int(data['rating']))
        
        feedback = Feedback(
            name=data.get('name') if data.get('name') else 'Anonymous',
            email=data.get('email'),
            category=data['category'],
            message=data['message'],
            rating=int(data['rating']),
            sentiment=sentiment
        )
        db.session.add(feedback)
        db.session.commit()
        
        return jsonify({
            'message': 'Feedback submitted successfully',
            'sentiment': sentiment
        }), 201
        
    except Exception as e:
        print(f"Error: {str(e)}")
        return jsonify({'error': f'Server error: {str(e)}'}), 500

@feedback_bp.route('/api/feedback/user', methods=['POST'])
def user_feedback():
    try:
        data = request.get_json()
        user = User.query.get(data['user_id'])
        
        if not user:
            return jsonify({'error': 'User not found'}), 404
        
        # Pass BOTH message and rating to sentiment analysis
        sentiment = analyze_sentiment(data['message'], int(data['rating']))
        
        feedback = Feedback(
            user_id=data['user_id'],
            name=user.name,
            email=user.email,
            category=data['category'],
            message=data['message'],
            rating=int(data['rating']),
            sentiment=sentiment
        )
        db.session.add(feedback)
        db.session.commit()
        
        return jsonify({
            'message': 'Feedback submitted successfully',
            'sentiment': sentiment
        }), 201
        
    except Exception as e:
        print(f"Error: {str(e)}")
        return jsonify({'error': f'Server error: {str(e)}'}), 500

@feedback_bp.route('/api/feedback/all', methods=['GET'])
def get_all_feedback():
    try:
        category = request.args.get('category')
        query = Feedback.query
        if category:
            query = query.filter_by(category=category)
        feedbacks = query.order_by(Feedback.timestamp.desc()).all()
        return jsonify([f.to_dict() for f in feedbacks]), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@feedback_bp.route('/api/feedback/user/<int:user_id>', methods=['GET'])
def get_user_feedback(user_id):
    try:
        feedbacks = Feedback.query.filter_by(user_id=user_id).order_by(Feedback.timestamp.desc()).all()
        return jsonify([f.to_dict() for f in feedbacks]), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@feedback_bp.route('/api/feedback/<int:id>', methods=['DELETE'])
def delete_feedback(id):
    try:
        feedback = Feedback.query.get_or_404(id)
        db.session.delete(feedback)
        db.session.commit()
        return jsonify({'message': 'Deleted successfully'}), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@feedback_bp.route('/api/feedback/stats', methods=['GET'])
def get_stats():
    try:
        total = Feedback.query.count()
        sentiment_data = db.session.query(
            Feedback.sentiment, 
            db.func.count(Feedback.id)
        ).group_by(Feedback.sentiment).all()
        
        category_data = db.session.query(
            Feedback.category, 
            db.func.count(Feedback.id), 
            db.func.avg(Feedback.rating)
        ).group_by(Feedback.category).all()
        
        return jsonify({
            'total': total,
            'sentiment': [{'sentiment': s, 'count': c} for s, c in sentiment_data],
            'categories': [
                {'category': cat, 'count': cnt, 'avg_rating': round(avg, 2) if avg else 0} 
                for cat, cnt, avg in category_data
            ]
        }), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500
