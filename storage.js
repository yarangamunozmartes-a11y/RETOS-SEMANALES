// Sistema de almacenamiento local
const Storage = {
    // CLAVES DE ALMACENAMIENTO
    KEYS: {
        USER_FOCUS: 'mindflow_focus',
        CURRENT_HABITS: 'mindflow_habits',
        DAILY_COMPLETIONS: 'mindflow_completions',
        PERSONAL_HABITS: 'mindflow_personal',
        PERSONAL_COMPLETIONS: 'mindflow_personal_completions',
        MONTH_START: 'mindflow_month_start'
    },

    // GUARDAR ENFOQUE DEL USUARIO
    saveFocus(focus) {
        localStorage.setItem(this.KEYS.USER_FOCUS, focus);
    },

    // OBTENER ENFOQUE
    getFocus() {
        return localStorage.getItem(this.KEYS.USER_FOCUS);
    },

    // GUARDAR HÁBITOS DEL MES
    saveHabits(habits) {
        localStorage.setItem(this.KEYS.CURRENT_HABITS, JSON.stringify(habits));
    },

    // OBTENER HÁBITOS DEL MES
    getHabits() {
        const habits = localStorage.getItem(this.KEYS.CURRENT_HABITS);
        return habits ? JSON.parse(habits) : null;
    },

    // GUARDAR COMPLETADO DE HÁBITO BASE
    saveDailyCompletion(date, habitId) {
        const key = `${this.KEYS.DAILY_COMPLETIONS}_${date}`;
        const completions = this.getDailyCompletions(date);
        completions.push(habitId);
        localStorage.setItem(key, JSON.stringify(completions));
    },

    // OBTENER COMPLETADOS DEL DÍA
    getDailyCompletions(date) {
        const key = `${this.KEYS.DAILY_COMPLETIONS}_${date}`;
        const completions = localStorage.getItem(key);
        return completions ? JSON.parse(completions) : [];
    },

    // VERIFICAR SI EL DÍA ESTÁ COMPLETO
    isDayComplete(date) {
        const completions = this.getDailyCompletions(date);
        const habits = this.getHabits();
        return habits && completions.length === habits.length;
    },

    // OBTENER DÍAS COMPLETOS DEL MES
    getMonthCompletions(year, month) {
        const completions = [];
        const daysInMonth = new Date(year, month + 1, 0).getDate();
        
        for (let day = 1; day <= daysInMonth; day++) {
            const date = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
            if (this.isDayComplete(date)) {
                completions.push(day);
            }
        }
        
        return completions;
    },

    // GUARDAR HÁBITOS PERSONALES
    savePersonalHabits(habits) {
        localStorage.setItem(this.KEYS.PERSONAL_HABITS, JSON.stringify(habits));
    },

    // OBTENER HÁBITOS PERSONALES
    getPersonalHabits() {
        const habits = localStorage.getItem(this.KEYS.PERSONAL_HABITS);
        return habits ? JSON.parse(habits) : [];
    },

    // GUARDAR COMPLETADO DE HÁBITO PERSONAL
    savePersonalCompletion(date, habitText) {
        const key = `${this.KEYS.PERSONAL_COMPLETIONS}_${date}`;
        const completions = this.getPersonalCompletions(date);
        completions.push(habitText);
        localStorage.setItem(key, JSON.stringify(completions));
    },

    // OBTENER COMPLETADOS PERSONALES DEL DÍA
    getPersonalCompletions(date) {
        const key = `${this.KEYS.PERSONAL_COMPLETIONS}_${date}`;
        const completions = localStorage.getItem(key);
        return completions ? JSON.parse(completions) : [];
    },

    // VERIFICAR SI HÁBITO PERSONAL ESTÁ COMPLETADO HOY
    isPersonalHabitComplete(date, habitText) {
        const completions = this.getPersonalCompletions(date);
        return completions.includes(habitText);
    },

    // GUARDAR INICIO DEL MES
    saveMonthStart(date) {
        localStorage.setItem(this.KEYS.MONTH_START, date);
    },

    // OBTENER INICIO DEL MES
    getMonthStart() {
        return localStorage.getItem(this.KEYS.MONTH_START);
    }
};

// Exportar para uso global
window.Storage = Storage;