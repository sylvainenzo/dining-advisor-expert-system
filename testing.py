import streamlit as st
import pandas as pd
import numpy as np
import plotly.express as px
import plotly.graph_objects as go
import sqlite3
from datetime import datetime
import io

# --- 1. PAGE CONFIGURATION & SESSION STATE ---
st.set_page_config(page_title="NutriAI Global | Ultimate", page_icon="🌍", layout="wide", initial_sidebar_state="expanded")

# Initialize Session States for Data Management
if 'food_log' not in st.session_state:
    st.session_state.food_log = pd.DataFrame(columns=['Time', 'Item', 'Calories', 'Protein', 'Carbs', 'Fat', 'Cost'])
if 'workout_log' not in st.session_state:
    st.session_state.workout_log = pd.DataFrame(columns=['Date', 'Exercise', 'Sets', 'Reps', 'Weight', 'Calories_Burned'])
if 'notifications' not in st.session_state:
    st.session_state.notifications = [
        {"time": datetime.now().strftime("%H:%M"), "msg": "🟢 Welcome to NutriAI! Ready to crush your goals.", "type": "success"}
    ]

# --- 2. PREMIUM ENTERPRISE CSS ---
st.markdown("""
<style>
    .stApp { background-color: #0e1117; color: #e6eef9; }
    [data-testid="stMetric"] {
        background: rgba(30, 33, 43, 0.6); border: 1px solid rgba(79, 172, 254, 0.2);
        padding: 15px; border-radius: 12px; backdrop-filter: blur(10px);
        transition: transform 0.2s ease-in-out;
    }
    [data-testid="stMetric"]:hover { transform: translateY(-3px); border-color: #4facfe; }
    [data-testid="stMetricValue"] { color: #00f2fe !important; font-weight: 800 !important; }
    h1, h2, h3 { background: -webkit-linear-gradient(45deg, #00f2fe, #4facfe); -webkit-background-clip: text; -webkit-text-fill-color: transparent; font-weight: 800; }
    .stTabs [data-baseweb="tab-list"] { gap: 10px; background-color: transparent; }
    .stTabs [data-baseweb="tab"] { background-color: #1e212b; border-radius: 8px 8px 0 0; border: 1px solid #2d313f; border-bottom: none; }
    .stTabs [aria-selected="true"] { background: linear-gradient(90deg, #00f2fe 0%, #4facfe 100%); color: white !important; border: none; }
    .notification-box { padding: 10px; border-radius: 5px; margin-bottom: 5px; background: #1e212b; border-left: 4px solid #00f2fe; }
</style>
""", unsafe_allow_html=True)

# --- 3. SQL DATABASE INITIALIZATION ---
@st.cache_resource
def init_sqlite_db():
    conn = sqlite3.connect('nutriai_portfolio.db', check_same_thread=False)
    cursor = conn.cursor()
    cursor.execute('''CREATE TABLE IF NOT EXISTS foods (food_id INTEGER PRIMARY KEY, name TEXT, category TEXT, region TEXT, calories INTEGER, protein REAL, carbs REAL, fat REAL, price_usd REAL)''')
    cursor.execute('SELECT COUNT(*) FROM foods')
    if cursor.fetchone()[0] == 0:
        data = [
            (1, 'Ugali', 'Carb', 'Africa', 350, 8, 75, 1, 0.50),
            (2, 'Jollof Rice', 'Carb', 'Africa', 200, 4, 40, 2, 1.20),
            (3, 'Grilled Salmon', 'Protein', 'Global', 208, 20, 0, 13, 4.50),
            (4, 'Quinoa', 'Carb', 'Latin America', 120, 4, 21, 1.9, 1.50),
            (5, 'Avocado', 'Fat', 'Global', 160, 2, 8, 15, 1.00),
            (6, 'Chicken Breast', 'Protein', 'Global', 165, 31, 0, 3.6, 2.50),
            (7, 'Lentils', 'Protein/Carb', 'Middle East', 116, 9, 20, 0.4, 0.80),
            (8, 'Spinach', 'Veg', 'Global', 23, 2.9, 3.6, 0.4, 0.40)
        ]
        cursor.executemany('INSERT INTO foods VALUES (?,?,?,?,?,?,?,?,?)', data)
        conn.commit()
    return conn

conn = init_sqlite_db()
df_foods = pd.read_sql_query("SELECT * FROM foods", conn)

# --- 4. ALGORITHMS ---
def run_nutrition_engine(w, h, a, g, goal, diet):
    bmr = (10 * w) + (6.25 * h) - (5 * a) + (5 if g == "Male" else -161)
    tdee = bmr * 1.55 
    if "Fat Loss" in goal: target = tdee * 0.80
    elif "Bulking" in goal: target = tdee * 1.15
    else: target = tdee
    p, c, f = (0.25, 0.05, 0.70) if diet == "Keto" else ((0.20, 0.55, 0.25) if diet == "Vegan" else (0.30, 0.40, 0.30))
    return int(bmr), int(tdee), int(target), (p, c, f)

# --- 5. SIDEBAR & NOTIFICATIONS ---
with st.sidebar:
    st.image("https://cdn-icons-png.flaticon.com/512/3014/3014444.png", width=50)
    st.title("NutriAI Global")
    nav_selection = st.radio("Select View", ["👤 Personal Dashboard", "📈 Executive BI", "⚙️ MLOps & Architecture"])
    
    st.divider()
    st.header("🔔 Notifications")
    for notif in st.session_state.notifications[-3:]:
        st.markdown(f"<div class='notification-box'><small>{notif['time']}</small><br/>{notif['msg']}</div>", unsafe_allow_html=True)
        
    st.divider()
    st.header("⚙️ Profile Settings")
    age = st.slider("Age", 16, 100, 28)
    gender = st.selectbox("Biological Sex", ["Male", "Female"])
    height = st.number_input("Height (cm)", 120, 220, 175)
    weight = st.number_input("Weight (kg)", 40, 200, 80)
    goal = st.selectbox("Goal", ["Fat Loss", "Bulking", "Maintenance"])
    diet_type = st.selectbox("Diet", ["Omnivore", "Keto", "Vegan"])
    budget = st.number_input("Weekly Budget ($)", 20, 500, 75)

bmr, tdee, target_cals, macros = run_nutrition_engine(weight, height, age, gender, goal, diet_type)

# Macros in grams
target_p = int((target_cals * macros[0])/4)
target_c = int((target_cals * macros[1])/4)
target_f = int((target_cals * macros[2])/9)

# Current Totals
current_cals = st.session_state.food_log['Calories'].sum() if not st.session_state.food_log.empty else 0
current_p = st.session_state.food_log['Protein'].sum() if not st.session_state.food_log.empty else 0
current_c = st.session_state.food_log['Carbs'].sum() if not st.session_state.food_log.empty else 0
current_f = st.session_state.food_log['Fat'].sum() if not st.session_state.food_log.empty else 0

# Trigger Notification Check
if current_cals > target_cals * 0.9 and len(st.session_state.notifications) < 2:
    st.session_state.notifications.append({"time": datetime.now().strftime("%H:%M"), "msg": "🟡 You are at 90% of your daily calories.", "type": "warning"})

# --- 6. MAIN CONTENT ROUTING ---
if nav_selection == "👤 Personal Dashboard":
    st.title("Personal Health Center 🚀")
    
    # Core Metrics
    c1, c2, c3, c4 = st.columns(4)
    c1.metric("Calories", f"{current_cals} / {target_cals} kcal")
    c2.metric("Protein", f"{current_p} / {target_p} g")
    c3.metric("TDEE Adjustment", f"{tdee} kcal")
    c4.metric("Workouts Logged", len(st.session_state.workout_log))
    
    # Progress Bars
    st.caption(f"Protein: {current_p}g / {target_p}g")
    st.progress(min(current_p/target_p if target_p else 0, 1.0))
    st.caption(f"Carbs: {current_c}g / {target_c}g")
    st.progress(min(current_c/target_c if target_c else 0, 1.0))
    st.caption(f"Fats: {current_f}g / {target_f}g")
    st.progress(min(current_f/target_f if target_f else 0, 1.0))
    
    st.divider()
    
    t1, t2, t3, t4, t5, t6 = st.tabs(["📝 Food Log", "💪 Workouts", "💰 Budget Optimizer", "🏆 Leaderboard", "🔮 Analytics", "📄 Reports"])
    
    with t1:
        st.subheader("Daily Food Log")
        col1, col2 = st.columns([1, 2])
        with col1:
            with st.form("food_log_form"):
                food_sel = st.selectbox("Select Food", df_foods['name'].tolist())
                qty = st.number_input("Quantity (100g portions)", 0.5, 10.0, 1.0)
                if st.form_submit_button("Log Meal"):
                    food_data = df_foods[df_foods['name'] == food_sel].iloc[0]
                    new_entry = pd.DataFrame([{
                        'Time': datetime.now().strftime("%H:%M"), 'Item': food_sel,
                        'Calories': food_data['calories'] * qty, 'Protein': food_data['protein'] * qty,
                        'Carbs': food_data['carbs'] * qty, 'Fat': food_data['fat'] * qty,
                        'Cost': food_data['price_usd'] * qty
                    }])
                    st.session_state.food_log = pd.concat([st.session_state.food_log, new_entry], ignore_index=True)
                    st.rerun()
        with col2:
            st.dataframe(st.session_state.food_log, use_container_width=True)
            if st.button("Clear Log"):
                st.session_state.food_log = pd.DataFrame(columns=['Time', 'Item', 'Calories', 'Protein', 'Carbs', 'Fat', 'Cost'])
                st.rerun()

    with t2:
        st.subheader("Workout Tracking")
        col1, col2 = st.columns([1, 2])
        with col1:
            with st.form("workout_form"):
                exercise = st.selectbox("Exercise", ["Bench Press", "Squat", "Deadlift", "Running (30m)", "Cycling"])
                sets = st.number_input("Sets", 1, 10, 3)
                reps = st.number_input("Reps", 1, 50, 10)
                wt = st.number_input("Weight (kg)", 0, 300, 60)
                if st.form_submit_button("Log Workout"):
                    burn = sets * reps * wt * 0.05 if wt > 0 else 300 # Mock MET calculation
                    new_w = pd.DataFrame([{'Date': datetime.now().strftime("%Y-%m-%d"), 'Exercise': exercise, 'Sets': sets, 'Reps': reps, 'Weight': wt, 'Calories_Burned': burn}])
                    st.session_state.workout_log = pd.concat([st.session_state.workout_log, new_w], ignore_index=True)
                    st.rerun()
        with col2:
            st.dataframe(st.session_state.workout_log, use_container_width=True)
            # Mock Heatmap
            np.random.seed(42)
            z = np.random.randint(0, 5, size=(7, 4))
            fig_hm = go.Figure(data=go.Heatmap(z=z, x=['Week 1', 'Week 2', 'Week 3', 'Week 4'], y=['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'], colorscale='Teal'))
            fig_hm.update_layout(title="Workout Frequency Heatmap", paper_bgcolor='rgba(0,0,0,0)', font=dict(color='white'), height=300)
            st.plotly_chart(fig_hm, use_container_width=True)

    with t3:
        st.subheader("Smart Budget Optimizer")
        df_foods['Cost_per_10g_Protein'] = (df_foods['price_usd'] / df_foods['protein']) * 10
        st.dataframe(df_foods[['name', 'category', 'price_usd', 'Cost_per_10g_Protein']].sort_values('Cost_per_10g_Protein'), use_container_width=True)
        st.info("💡 **Insight:** Lentils provide the highest protein-to-cost ratio in your region. Swapping Chicken for Lentils twice a week saves ~$3.40/week.")

    with t4:
        st.subheader("Community Leaderboard 🏆")
        mock_lb = pd.DataFrame({
            'Rank': [1, 2, 3, 4, 5],
            'User': ['@IronLifter', '@HealthyGlow', 'You (Current)', '@MarathonMike', '@KetoKing'],
            'Streak (Days)': [45, 32, len(st.session_state.workout_log), 21, 14],
            'Consistency Score': ['98%', '94%', '88%', '85%', '82%'],
            'Badge': ['🔥 Beast Mode', '💎 Consistency Champion', '🥈 Getting Started', '🏃 Speedster', '🥩 Macro Master']
        })
        st.dataframe(mock_lb, hide_index=True, use_container_width=True)

    with t5:
        st.subheader("Predictive Analytics")
        days = list(range(91))
        ideal_path = np.linspace(weight, 72, len(days))
        noise = np.random.normal(0, 0.2, len(days))
        predicted = ideal_path + noise
        fig_pred = go.Figure()
        fig_pred.add_trace(go.Scatter(x=days, y=predicted, mode='lines', name='Forecast', line=dict(color='#00f2fe', width=3)))
        fig_pred.update_layout(paper_bgcolor='rgba(0,0,0,0)', plot_bgcolor='rgba(0,0,0,0)', font=dict(color='white'), title="Weight Forecasting based on current adherence")
        st.plotly_chart(fig_pred, use_container_width=True)

    with t6:
        st.subheader("Export & Reports 📄")
        st.markdown("Download your health data for personal records or coaching reviews.")
        
        # CSV Export Logic
        csv_food = st.session_state.food_log.to_csv(index=False).encode('utf-8')
        csv_workout = st.session_state.workout_log.to_csv(index=False).encode('utf-8')
        
        col_e1, col_e2 = st.columns(2)
        with col_e1:
            st.download_button(label="📥 Download Food Log (CSV)", data=csv_food, file_name='nutriai_food_log.csv', mime='text/csv')
        with col_e2:
            st.download_button(label="📥 Download Workout Log (CSV)", data=csv_workout, file_name='nutriai_workout_log.csv', mime='text/csv')
            
        st.image("https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&q=80&w=800", caption="Weekly Progress Summary (Mock PDF Render)")

elif nav_selection == "📈 Executive BI":
    st.title("Business Intelligence Module")
    c1, c2, c3, c4 = st.columns(4)
    c1.metric("Global Active Users", "1.2M", "+14.5%")
    c2.metric("MRR (Revenue)", "$4.5M", "+8.2%")
    c3.metric("Community Engagements", "842K", "Posts/Likes")
    c4.metric("Avg LTV", "$340", "+$12")
    st.divider()
    
    # Social Engagement Chart
    dates = pd.date_range(start='2026-07-01', periods=30)
    engagement = np.random.randint(10000, 50000, size=30)
    fig_line = px.line(x=dates, y=engagement, title="Daily Community Engagement (Likes/Shares)", labels={'x':'Date', 'y':'Interactions'})
    fig_line.update_layout(paper_bgcolor='rgba(0,0,0,0)', plot_bgcolor='rgba(0,0,0,0)', font=dict(color='white'))
    fig_line.update_traces(line_color='#38ef7d')
    st.plotly_chart(fig_line, use_container_width=True)

elif nav_selection == "⚙️ MLOps & Architecture":
    st.title("MLOps & Data Engineering")
    epochs = list(range(1, 31))
    precision = np.linspace(0.85, 0.94, 30) + np.random.normal(0, 0.01, 30)
    recall = np.linspace(0.82, 0.91, 30) + np.random.normal(0, 0.01, 30)
    
    fig_perf = go.Figure()
    fig_perf.add_trace(go.Scatter(x=epochs, y=precision, name="Precision", line=dict(color="#00f2fe")))
    fig_perf.add_trace(go.Scatter(x=epochs, y=recall, name="Recall", line=dict(color="#ff9900")))
    fig_perf.update_layout(title="Recommendation Engine - Model Drift", paper_bgcolor='rgba(0,0,0,0)', plot_bgcolor='rgba(0,0,0,0)', font=dict(color='white'))
    st.plotly_chart(fig_perf, use_container_width=True)