// CATÁLOGO DE HÁBITOS POR ÁREA
const HabitCatalog = {
    CLARIDAD: [
        {
            id: 'claridad_1',
            title: 'Observación consciente',
            description: 'Un momento de atención plena a tu entorno',
            duration: '1 minuto',
            area: 'claridad'
        },
        {
            id: 'claridad_2',
            title: 'Pregunta esencial',
            description: 'escribe 3 hojas de tus prioridades diarias',
            duration: '30 segundos',
            area: 'claridad'
        },
        {
            id: 'claridad_3',
            title: 'Decisión clara',
            description: 'toma una desicion y justifica el por que',
            duration: '2 minutos',
            area: 'claridad'
        },
        {
            id: 'claridad_4',
            title: 'Espacio mental',
            description: 'mira un objeto y piensa para que mas podria servir',
            duration: '1 minuto',
            area: 'claridad'
        },
        {
            id: 'claridad_5',
            title: 'Intención simple',
            description: 'mirate y di algo claro acerca de ti',
            duration: '30 segundos',
            area: 'claridad'
        }
    ],

    CRITICO: [
        {
            id: 'critico_1',
            title: 'Pregunta crítica',
            description: 'Cuestiona una suposición que tienes',
            duration: '1 minuto',
            area: 'critico'
        },
        {
            id: 'critico_2',
            title: 'Análisis simple',
            description: 'Observa un hecho desde dos perspectivas',
            duration: '2 minutos',
            area: 'critico'
        },
        {
            id: 'critico_3',
            title: 'Duda saludable',
            description: 'Expresa una duda sobre algo que crees saber',
            duration: '1 minuto',
            area: 'critico'
        },
        {
            id: 'critico_4',
            title: 'Evidencia mínima',
            description: 'Identifica la evidencia detrás de una creencia',
            duration: '1 minuto',
            area: 'critico'
        },
        {
            id: 'critico_5',
            title: 'Perspectiva alterna',
            description: 'Considera un punto de vista opuesto',
            duration: '2 minutos',
            area: 'critico'
        }
    ],

    PROPIO: [
        {
            id: 'propio_1',
            title: 'Verdad personal',
            description: 'cuestiona una verdad que conoces de ti mismo',
            duration: '1 minuto',
            area: 'propio'
        },
        {
            id: 'propio_2',
            title: 'Opinión auténtica',
            description: 'Expresa una opinión sin influencias externas',
            duration: '1 minuto',
            area: 'propio'
        },
        {
            id: 'propio_3',
            title: 'Deseo propio',
            description: 'Reconoce un deseo que viene de tu interior',
            duration: '30 segundos',
            area: 'propio'
        },
        {
            id: 'propio_4',
            title: 'Valor personal',
            description: 'di todo lo que puedes sobre ti mismo',
            duration: '1 minuto',
            area: 'propio'
        },
        {
            id: 'propio_5',
            title: 'Autenticidad simple',
            description: 'actua como tu mismo crees que eres',
            duration: '2 minutos',
            area: 'propio'
        }
    ],

    // SELECCIONAR 3 HÁBITOS ALEATORIOS PARA UN ÁREA
    selectHabitsForArea(area) {
        const areaHabits = this[area.toUpperCase()];
        if (!areaHabits) return [];
        
        const shuffled = [...areaHabits].sort(() => Math.random() - 0.5);
        return shuffled.slice(0, 3);
    },

    getHabitById(id) {
        const allHabits = [...this.CLARIDAD, ...this.CRITICO, ...this.PROPIO];
        return allHabits.find(habit => habit.id === id);
    }
};

// SISTEMA DE HÁBITOS
const HabitSystem = {
    // INICIALIZAR HÁBITOS PARA UN ÁREA
    initializeHabits(area) {
        const habits = HabitCatalog.selectHabitsForArea(area);
        Storage.saveHabits(habits);
        
        const today = new Date();
        const monthStart = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-01`;
        Storage.saveMonthStart(monthStart);
        
        return habits;
    },
// En el objeto HabitSystem, agregar esta función:

// COMPLETAR HÁBITO PERSONAL (MEJORADA)
completePersonalHabit(habitText) {
    try {
        const today = this.getTodayString();
        Storage.savePersonalCompletion(today, habitText);
        console.log(`Hábito personal completado: ${habitText}`);
        return true;
    } catch (error) {
        console.error('Error completando hábito personal:', error);
        return false;
    }
},

// VERIFICAR SI HÁBITO PERSONAL ESTÁ COMPLETO (MEJORADA)
isPersonalHabitComplete(habitText) {
    try {
        const today = this.getTodayString();
        return Storage.isPersonalHabitComplete(today, habitText);
    } catch (error) {
        console.error('Error verificando hábito personal:', error);
        return false;
    }
},
    // OBTENER HÁBITOS ACTUALES
    getCurrentHabits() {
        return Storage.getHabits();
    },

    // COMPLETAR UN HÁBITO
    completeHabit(habitId) {
        const today = this.getTodayString();
        Storage.saveDailyCompletion(today, habitId);
        
        return {
            habitCompleted: true,
            dayComplete: this.isTodayComplete()
        };
    },

    // VERIFICAR SI EL DÍA ESTÁ COMPLETO
    isTodayComplete() {
        const today = this.getTodayString();
        return Storage.isDayComplete(today);
    },

    // OBTENER COMPLETADOS DE HOY
    getTodayCompletions() {
        const today = this.getTodayString();
        return Storage.getDailyCompletions(today);
    },

    // FORMATO DE FECHA PARA HOY
    getTodayString() {
        const today = new Date();
        return `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;
    },

    // OBTENER ESTADÍSTICAS DEL MES
    getMonthStats() {
        const today = new Date();
        const year = today.getFullYear();
        const month = today.getMonth();
        
        const completions = Storage.getMonthCompletions(year, month);
        const daysInMonth = new Date(year, month + 1, 0).getDate();
        
        return {
            daysPresent: completions.length,
            daysAbsent: daysInMonth - completions.length,
            totalDays: daysInMonth
        };
    },

    // VERIFICAR SI ES NUEVO MES
    isNewMonth() {
        const monthStart = Storage.getMonthStart();
        if (!monthStart) return true;
        
        const today = new Date();
        const currentMonth = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-01`;
        
        return monthStart !== currentMonth;
    },

    // COMPLETAR HÁBITO PERSONAL
    completePersonalHabit(habitText) {
        const today = this.getTodayString();
        Storage.savePersonalCompletion(today, habitText);
        return true;
    },

    // VERIFICAR SI HÁBITO PERSONAL ESTÁ COMPLETO
    isPersonalHabitComplete(habitText) {
        const today = this.getTodayString();
        return Storage.isPersonalHabitComplete(today, habitText);
    }
};

// Exportar para uso global
window.HabitCatalog = HabitCatalog;
window.HabitSystem = HabitSystem;