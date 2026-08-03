import json
import streamlit as st

# ==========================================
# MODULE 1: KNOWLEDGE BASE LOADER
# ==========================================
def load_knowledge_base():
    try:
        with open('/Users/user/DATA SCIENCE PROJECTS /AI CAPSTONE PROJECT/restaurants.json', 'r') as file:
            return json.load(file)
    except FileNotFoundError:
        st.error("Error: Could not find 'restaurants.json'.")
        return []
# ==========================================
# MODULE 2: RULE ENGINE (FORWARD CHAINING)
# ==========================================
def evaluate_rules(user_facts, restaurant):
    eliminated = False
    score = 0
    trace = [] # Explanation mechanism

    # -- Elimination Rules (Hard Constraints) --
    if user_facts['diet'] == 'Halal' and not restaurant['halal']:
        eliminated = True
        trace.append("Eliminated: Does not serve Halal food.")
    if user_facts['diet'] == 'Vegetarian' and not restaurant['vegetarian_friendly']:
        eliminated = True
        trace.append("Eliminated: Not vegetarian friendly.")
    if user_facts['group_size'] > restaurant['group_seating']:
        eliminated = True
        trace.append(f"Eliminated: Cannot accommodate group of {user_facts['group_size']}.")
    if user_facts['budget'] < restaurant['price_range']:
        eliminated = True
        trace.append("Eliminated: Exceeds your budget.")

    # -- Scoring Rules (Soft Preferences) --
    if not eliminated:
        if user_facts['cuisine'] == restaurant['cuisine']:
            score += 10
            trace.append("Strong Match: Cuisine matches your preference (+10).")
        if user_facts['location'] == restaurant['location']:
            score += 5
            trace.append("Match: Located in your preferred area (+5).")
        if user_facts['occasion'] in restaurant['good_for']:
            score += 5
            trace.append("Match: Great for your occasion (+5).")
        if restaurant['rating'] >= 4.5:
            score += 2
            trace.append("Bonus: Highly rated by other users (+2).")

    return eliminated, score, trace

def inference_engine(user_facts, kb):
    recommendations = []
    
    # Forward chaining loop: iterate rules over facts
    for restaurant in kb:
        eliminated, score, trace = evaluate_rules(user_facts, restaurant)
        if not eliminated:
            recommendations.append({
                "restaurant": restaurant,
                "score": score,
                "explanation": trace
            })
            
    # Conflict resolution: Sort descending by score
    recommendations.sort(key=lambda x: x['score'], reverse=True)
    return recommendations

# ==========================================
# MODULE 3: GUI / WEB INTERFACE (STREAMLIT)
# ==========================================
def main():
    st.title("Restaurant Recommendation Expert System")
    st.write("Find the perfect dining spot for your next meal.")

    kb = load_knowledge_base()

    st.sidebar.header("Your Preferences")
    cuisine = st.sidebar.selectbox("Preferred Cuisine", ["Any", "Mixed", "Fusion", "Fast Food"])
    budget_map = {"Low": 1, "Medium": 2, "High": 3}
    budget = st.sidebar.select_slider("Maximum Budget", options=["Low", "Medium", "High"], value="High")
    location = st.sidebar.selectbox("Location", ["Any", "Westlands", "Karen", "CBD"])
    diet = st.sidebar.selectbox("Dietary Restriction", ["None", "Vegetarian", "Halal"])
    occasion = st.sidebar.selectbox("Occasion", ["casual", "date", "business", "family"])
    group_size = st.sidebar.number_input("Group Size", min_value=1, max_value=50, value=2)

    # Build fact base
    user_facts = {
        "cuisine": cuisine,
        "budget": budget_map[budget],
        "location": location,
        "diet": diet,
        "occasion": occasion,
        "group_size": group_size
    }

    if st.sidebar.button("Find Restaurants"):
        st.subheader("System Recommendations")
        
        # Run inference
        results = inference_engine(user_facts, kb)
        
        if not results:
            st.warning("No restaurants match your strict constraints. Try relaxing your budget or group size.")
        else:
            for rank, res in enumerate(results, 1):
                rest = res['restaurant']
                st.markdown(f"### {rank}. {rest['name']} (Score: {res['score']})")
                st.write(f"**Location:** {rest['location']} | **Rating:** {rest['rating']} ⭐ | **Cuisine:** {rest['cuisine']}")
                
                st.markdown("**Why was this recommended? (Inference Trace):**")
                for exp in res['explanation']:
                    st.write(f"- {exp}")
                st.divider()

if __name__ == "__main__":
    main()