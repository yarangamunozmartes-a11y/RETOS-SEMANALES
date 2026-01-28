// APLICACIÓN PRINCIPAL - VERSIÓN COMPLETA Y CORREGIDA
const MindFlowApp = {
    // ELEMENTOS DEL DOM
    elements: {},
    
    // ESTADO DE LA APLICACIÓN
    state: {
        currentFocus: null,
        currentHabits: [],
        todayCompletions: [],
        selectedHabit: null,
        selectedPersonalHabit: null,
        isRecording: false,
        recognition: null,
        personalHabits: []
    },

    // INICIALIZAR APLICACIÓN
    init() {
        console.log('🚀 Iniciando MindFlow...');
        this.cacheElements();
        this.loadInitialState();
        this.setupEventListeners();
        this.setupVoiceRecognition();
        this.loadPersonalHabits();
        this.setupInstallPrompt();
        this.requestNotifications();
        
        console.log('✅ MindFlow iniciado correctamente');
        console.log('🎤 Reconocimiento de voz:', this.state.recognition ? 'Disponible' : 'No disponible');
    },

    // CACHEAR ELEMENTOS DEL DOM
    cacheElements() {
        console.log('🔍 Cacheando elementos DOM...');
        this.elements = {
            // Pantallas
            focusScreen: document.getElementById('focusScreen'),
            habitsScreen: document.getElementById('habitsScreen'),
            voiceScreen: document.getElementById('voiceScreen'),
            calendarScreen: document.getElementById('calendarScreen'),
            
            // Opciones de enfoque
            focusOptions: document.querySelectorAll('.option'),
            
            // Elementos de hábitos
            habitTitles: [
                document.getElementById('habit1Title'),
                document.getElementById('habit2Title'),
                document.getElementById('habit3Title')
            ],
            habitDescs: [
                document.getElementById('habit1Desc'),
                document.getElementById('habit2Desc'),
                document.getElementById('habit3Desc')
            ],
            declareButtons: document.querySelectorAll('.declare-btn'),
            statusIndicators: [
                document.getElementById('status1'),
                document.getElementById('status2'),
                document.getElementById('status3')
            ],
            
            // Estado del día
            dayStatus: document.getElementById('dayStatus'),
            completedCount: document.getElementById('completedCount'),
            
            // Interfaz de voz
            startVoiceBtn: document.getElementById('startVoice'),
            cancelVoiceBtn: document.getElementById('cancelVoice'),
            recorderVisual: document.getElementById('recorderVisual'),
            voiceStatus: document.getElementById('voiceStatus'),
            
            // Calendario
            calendarDays: document.getElementById('calendarDays'),
            daysPresent: document.getElementById('daysPresent'),
            daysAbsent: document.getElementById('daysAbsent'),
            summaryText: document.getElementById('summaryText'),
            
            // Mes actual
            currentMonth: document.getElementById('currentMonth'),
            daysCompleted: document.getElementById('daysCompleted'),
            
            // Navegación
            navButtons: document.querySelectorAll('.nav-btn'),
            
            // Hábitos personales
            personalModal: document.getElementById('personalModal'),
            personalHabitsList: document.getElementById('personalHabitsList'),
            newHabitInput: document.getElementById('newHabitInput'),
            addPersonalHabit: document.getElementById('addPersonalHabit'),
            closePersonalModal: document.getElementById('closePersonalModal')
        };
        console.log('✅ Elementos cacheados');
    },

    // CARGAR ESTADO INICIAL
    loadInitialState() {
        console.log('📂 Cargando estado inicial...');
        
        if (HabitSystem.isNewMonth()) {
            console.log('🆕 Nuevo mes detectado, mostrando pantalla de enfoque');
            this.showScreen('focusScreen');
            this.updateMonthDisplay();
            return;
        }
        
        const savedFocus = Storage.getFocus();
        console.log('Enfoque guardado:', savedFocus);
        
        if (!savedFocus) {
            console.log('❌ No hay enfoque guardado, mostrando pantalla de enfoque');
            this.showScreen('focusScreen');
            return;
        }
        
        this.state.currentFocus = savedFocus;
        
        const currentHabits = HabitSystem.getCurrentHabits();
        console.log('Hábitos actuales:', currentHabits);
        
        if (!currentHabits || currentHabits.length === 0) {
            console.log('🔄 Inicializando hábitos para enfoque:', savedFocus);
            this.state.currentHabits = HabitSystem.initializeHabits(savedFocus);
        } else {
            this.state.currentHabits = currentHabits;
        }
        
        this.state.todayCompletions = HabitSystem.getTodayCompletions();
        console.log('Completados hoy:', this.state.todayCompletions);
        
        this.updateHabitsDisplay();
        this.updateDayStatus();
        this.updateCalendar();
        this.updateMonthStats();
        
        this.showScreen('habitsScreen');
        this.updateMonthDisplay();
        
        console.log('✅ Estado inicial cargado');
    },

    // CONFIGURAR EVENT LISTENERS
    setupEventListeners() {
        console.log('🔗 Configurando event listeners...');
        
        // Opciones de enfoque
        this.elements.focusOptions.forEach(option => {
            option.addEventListener('click', (e) => {
                console.log('🎯 Opción seleccionada:', e.currentTarget.dataset.focus);
                this.selectFocus(e.currentTarget.dataset.focus);
            });
        });
        
        // Botones de declaración de hábitos base
        this.elements.declareButtons.forEach(button => {
            button.addEventListener('click', (e) => {
                const habitId = parseInt(e.currentTarget.dataset.habit);
                console.log('📝 Declarando hábito base #', habitId);
                this.selectHabitForDeclaration(habitId);
            });
        });
        
        // Controles de voz principales
        this.elements.startVoiceBtn.addEventListener('click', () => {
            console.log('🎤 Iniciando reconocimiento de voz');
            this.startVoiceRecognition();
        });
        
        this.elements.cancelVoiceBtn.addEventListener('click', () => {
            console.log('❌ Cancelando reconocimiento de voz');
            this.cancelVoiceRecognition();
        });
        
        // Navegación
        this.elements.navButtons.forEach(button => {
            button.addEventListener('click', (e) => {
                const screen = e.currentTarget.dataset.screen;
                console.log('🧭 Navegando a:', screen);
                this.navigateTo(screen);
            });
        });
        
        // Hábitos personales
        this.elements.addPersonalHabit.addEventListener('click', () => {
            console.log('➕ Agregando hábito personal');
            this.addPersonalHabit();
        });
        
        this.elements.closePersonalModal.addEventListener('click', () => {
            console.log('✕ Cerrando modal de hábitos personales');
            this.closePersonalModal();
        });
        
        // Evento para abrir modal de hábitos personales
        const personalNavBtn = document.querySelector('[data-screen="personal"]');
        if (personalNavBtn) {
            personalNavBtn.addEventListener('click', (e) => {
                e.preventDefault();
                console.log('📋 Abriendo hábitos personales');
                this.showPersonalModal();
            });
        }
        
        // Cerrar modal al hacer clic fuera
        this.elements.personalModal.addEventListener('click', (e) => {
            if (e.target === this.elements.personalModal) {
                this.closePersonalModal();
            }
        });
        
        // Enter para agregar hábito personal
        this.elements.newHabitInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                console.log('⏎ Enter presionado para agregar hábito');
                this.addPersonalHabit();
            }
        });
        
        console.log('✅ Event listeners configurados');
    },

    // CONFIGURAR RECONOCIMIENTO DE VOZ
    setupVoiceRecognition() {
        console.log('🔊 Configurando reconocimiento de voz...');
        
        if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
            const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
            this.state.recognition = new SpeechRecognition();
            
            this.state.recognition.lang = 'es-ES';
            this.state.recognition.interimResults = false;
            this.state.recognition.maxAlternatives = 1;
            this.state.recognition.continuous = false;
            
            console.log('✅ Reconocimiento de voz configurado');
        } else {
            console.warn('❌ Reconocimiento de voz no soportado en este navegador');
            this.setVoiceStatus('Voz no disponible en este navegador');
            if (this.elements.startVoiceBtn) {
                this.elements.startVoiceBtn.disabled = true;
                this.elements.startVoiceBtn.textContent = 'Voz no disponible';
            }
        }
    },

    // CONFIGURAR PROMPT DE INSTALACIÓN
    setupInstallPrompt() {
        if ('serviceWorker' in navigator && 'BeforeInstallPromptEvent' in window) {
            window.addEventListener('beforeinstallprompt', (e) => {
                e.preventDefault();
                console.log('📲 PWA: Prompt de instalación disponible');
                
                // Mostrar botón de instalación después de 5 segundos
                setTimeout(() => {
                    this.showInstallButton(e);
                }, 5000);
            });
        }
    },

    // MOSTRAR BOTÓN DE INSTALACIÓN
    showInstallButton(deferredPrompt) {
        if (!document.getElementById('installButton')) {
            const installBtn = document.createElement('button');
            installBtn.id = 'installButton';
            installBtn.className = 'install-btn';
            installBtn.innerHTML = '📲 Instalar App';
            installBtn.style.cssText = `
                position: fixed;
                bottom: 100px;
                right: 20px;
                padding: 12px 20px;
                background: #ffffff;
                color: #000000;
                border: none;
                border-radius: 8px;
                font-weight: 600;
                cursor: pointer;
                z-index: 1000;
                box-shadow: 0 4px 12px rgba(0,0,0,0.3);
                font-family: inherit;
                font-size: 14px;
                animation: pulse 2s infinite;
            `;
            
            installBtn.addEventListener('click', async () => {
                if (deferredPrompt) {
                    deferredPrompt.prompt();
                    const { outcome } = await deferredPrompt.userChoice;
                    console.log(`Usuario eligió: ${outcome}`);
                    deferredPrompt = null;
                    installBtn.remove();
                }
            });
            
            document.body.appendChild(installBtn);
            console.log('✅ Botón de instalación mostrado');
        }
    },

    // SOLICITAR NOTIFICACIONES
    requestNotifications() {
        if ('Notification' in window && Notification.permission === 'default') {
            Notification.requestPermission().then(permission => {
                console.log('🔔 Permiso de notificaciones:', permission);
            });
        }
    },

    // ENVIAR NOTIFICACIÓN
    sendNotification(title, body) {
        if ('Notification' in window && Notification.permission === 'granted') {
            try {
                new Notification(title, { body, silent: true });
                console.log('📨 Notificación enviada:', body);
            } catch (error) {
                console.error('Error enviando notificación:', error);
            }
        }
    },

    // SELECCIONAR ENFOQUE
    selectFocus(focus) {
        console.log('🎯 Seleccionando enfoque:', focus);
        
        Storage.saveFocus(focus);
        this.state.currentFocus = focus;
        this.state.currentHabits = HabitSystem.initializeHabits(focus);
        
        this.updateHabitsDisplay();
        this.updateMonthDisplay();
        this.showScreen('habitsScreen');
        
        console.log('✅ Enfoque seleccionado:', focus);
    },

    // SELECCIONAR HÁBITO PARA DECLARACIÓN
    selectHabitForDeclaration(habitNumber) {
        if (habitNumber < 1 || habitNumber > 3) {
            console.error('❌ Número de hábito inválido:', habitNumber);
            return;
        }
        
        const habit = this.state.currentHabits[habitNumber - 1];
        if (!habit) {
            console.error('❌ Hábito no encontrado:', habitNumber);
            return;
        }
        
        console.log('📝 Seleccionando hábito para declaración:', habit.title);
        
        if (this.state.todayCompletions.includes(habit.id)) {
            console.log('⚠️ Hábito ya declarado hoy:', habit.title);
            this.showToast('Este hábito ya fue declarado hoy', 'warning');
            return;
        }
        
        this.state.selectedHabit = habit;
        this.showScreen('voiceScreen');
        this.setVoiceStatus(`Listo para declarar: "${habit.title}"`);
        
        console.log('✅ Hábito seleccionado para declaración:', habit.title);
    },

    // INICIAR RECONOCIMIENTO DE VOZ
    startVoiceRecognition() {
        if (!this.state.recognition) {
            console.error('❌ Reconocimiento de voz no disponible');
            this.setVoiceStatus('Reconocimiento de voz no disponible');
            return;
        }
        
        if (this.state.isRecording) {
            console.log('⏸️ Deteniendo grabación...');
            this.stopVoiceRecognition();
            return;
        }
        
        try {
            console.log('🎤 Iniciando grabación de voz...');
            this.state.isRecording = true;
            this.state.recognition.start();
            
            this.elements.recorderVisual.classList.add('recording');
            this.elements.startVoiceBtn.textContent = 'Detener';
            this.elements.startVoiceBtn.style.background = '#FF6B6B';
            this.setVoiceStatus('🎤 Escuchando... Habla ahora');
            
            console.log('✅ Grabación iniciada');
            
        } catch (error) {
            console.error('❌ Error al iniciar reconocimiento:', error);
            this.setVoiceStatus('Error. Intenta nuevamente.');
            this.state.isRecording = false;
            this.elements.startVoiceBtn.textContent = 'Hablar ahora';
            this.elements.startVoiceBtn.style.background = '';
        }
    },

    // DETENER RECONOCIMIENTO DE VOZ
    stopVoiceRecognition() {
        if (this.state.recognition && this.state.isRecording) {
            try {
                this.state.recognition.stop();
                console.log('⏹️ Grabación detenida');
            } catch (error) {
                console.error('Error al detener reconocimiento:', error);
            }
        }
        
        this.state.isRecording = false;
        
        if (this.elements.recorderVisual) {
            this.elements.recorderVisual.classList.remove('recording');
        }
        
        if (this.elements.startVoiceBtn) {
            this.elements.startVoiceBtn.textContent = 'Hablar ahora';
            this.elements.startVoiceBtn.style.background = '';
        }
    },

    // CANCELAR RECONOCIMIENTO
    cancelVoiceRecognition() {
        console.log('❌ Cancelando declaración');
        this.stopVoiceRecognition();
        this.showScreen('habitsScreen');
    },

    // PROCESAR COMANDO DE VOZ
    processVoiceCommand(transcript) {
        console.log('🗣️ Comando de voz detectado:', transcript);
        
        const acceptedPhrases = ['lo logré', 'hecho', 'cumplido', 'listo', 'terminado'];
        const isAccepted = acceptedPhrases.some(phrase => 
            transcript.toLowerCase().includes(phrase)
        );
        
        if (!isAccepted) {
            console.log('❌ Frase no reconocida:', transcript);
            this.setVoiceStatus('Frase no reconocida. Di "lo logré", "hecho" o "cumplido"');
            return;
        }
        
        if (this.state.selectedHabit) {
            console.log('✅ Frase aceptada, registrando hábito:', this.state.selectedHabit.title);
            
            const result = HabitSystem.completeHabit(this.state.selectedHabit.id);
            
            if (result.habitCompleted) {
                this.state.todayCompletions.push(this.state.selectedHabit.id);
                
                this.updateHabitStatus(this.state.selectedHabit);
                this.updateDayStatus();
                this.updateMonthDisplay();
                
                this.setVoiceStatus(`✅ Declarado: ${this.state.selectedHabit.title}`);
                
                if (result.dayComplete) {
                    setTimeout(() => {
                        this.setVoiceStatus('🎉 ¡Día completo! Presencia lograda.');
                        this.showToast('¡Día completo!', 'success');
                    }, 1000);
                }
                
                setTimeout(() => {
                    this.showScreen('habitsScreen');
                    this.stopVoiceRecognition();
                    this.showToast(`Hábito "${this.state.selectedHabit.title}" registrado`, 'success');
                }, 1500);
            }
        }
    },

    // ACTUALIZAR ESTADO DEL HÁBITO
    updateHabitStatus(habit) {
        const habitIndex = this.state.currentHabits.findIndex(h => h.id === habit.id);
        if (habitIndex === -1) {
            console.error('❌ Hábito no encontrado para actualizar:', habit.id);
            return;
        }
        
        console.log('🔄 Actualizando estado del hábito #', habitIndex + 1);
        
        if (this.elements.statusIndicators[habitIndex]) {
            this.elements.statusIndicators[habitIndex].classList.add('completed');
        }
        
        if (this.elements.declareButtons[habitIndex]) {
            this.elements.declareButtons[habitIndex].textContent = 'Declarado';
            this.elements.declareButtons[habitIndex].disabled = true;
            this.elements.declareButtons[habitIndex].classList.add('declared');
        }
    },

    // ACTUALIZAR DISPLAY DE HÁBITOS
    updateHabitsDisplay() {
        if (!this.state.currentHabits || this.state.currentHabits.length === 0) {
            console.warn('⚠️ No hay hábitos para mostrar');
            return;
        }
        
        console.log('🔄 Actualizando display de hábitos');
        
        this.state.currentHabits.forEach((habit, index) => {
            console.log(`  Hábito ${index + 1}: ${habit.title}`);
            
            if (this.elements.habitTitles[index]) {
                this.elements.habitTitles[index].textContent = habit.title;
            }
            
            if (this.elements.habitDescs[index]) {
                this.elements.habitDescs[index].textContent = habit.description;
            }
            
            const isCompleted = this.state.todayCompletions.includes(habit.id);
            
            if (isCompleted) {
                console.log(`  ✅ Hábito ${index + 1} ya completado`);
                this.updateHabitStatus(habit);
            } else {
                console.log(`  ⏳ Hábito ${index + 1} pendiente`);
                
                if (this.elements.statusIndicators[index]) {
                    this.elements.statusIndicators[index].classList.remove('completed');
                }
                
                if (this.elements.declareButtons[index]) {
                    this.elements.declareButtons[index].textContent = 'Declarar cumplimiento';
                    this.elements.declareButtons[index].disabled = false;
                    this.elements.declareButtons[index].classList.remove('declared');
                }
            }
        });
    },

    // ACTUALIZAR ESTADO DEL DÍA
    updateDayStatus() {
        const isComplete = HabitSystem.isTodayComplete();
        const completedCount = this.state.todayCompletions.length;
        const totalHabits = this.state.currentHabits.length;
        
        console.log(`📊 Estado del día: ${completedCount}/${totalHabits} completados`);
        
        if (this.elements.dayStatus) {
            this.elements.dayStatus.textContent = isComplete ? '✅ Completado' : '⏳ No completado';
            this.elements.dayStatus.className = isComplete ? 'completed' : '';
        }
        
        if (this.elements.completedCount) {
            this.elements.completedCount.textContent = `Completados hoy: ${completedCount}/${totalHabits}`;
        }
    },

    // ACTUALIZAR CALENDARIO
    updateCalendar() {
        if (!this.elements.calendarDays) {
            console.warn('⚠️ Elemento calendarDays no encontrado');
            return;
        }
        
        console.log('📅 Actualizando calendario...');
        
        const today = new Date();
        const year = today.getFullYear();
        const month = today.getMonth();
        
        const firstDay = new Date(year, month, 1);
        const startingDay = firstDay.getDay();
        
        const daysInMonth = new Date(year, month + 1, 0).getDate();
        const completedDays = Storage.getMonthCompletions(year, month);
        
        console.log(`  Mes: ${month + 1}/${year}, Días: ${daysInMonth}, Completados: ${completedDays.length}`);
        
        this.elements.calendarDays.innerHTML = '';
        
        // Días vacíos al inicio
        for (let i = 0; i < startingDay; i++) {
            const emptyDay = document.createElement('div');
            emptyDay.className = 'day-cell empty';
            this.elements.calendarDays.appendChild(emptyDay);
        }
        
        // Días del mes
        for (let day = 1; day <= daysInMonth; day++) {
            const dayCell = document.createElement('div');
            dayCell.className = 'day-cell';
            dayCell.textContent = day;
            
            const isToday = day === today.getDate() && month === today.getMonth();
            const isCompleted = completedDays.includes(day);
            
            if (isToday) {
                dayCell.classList.add('today');
                console.log(`  📌 Hoy: día ${day}`);
            }
            
            if (isCompleted) {
                dayCell.classList.add('completed');
            }
            
            this.elements.calendarDays.appendChild(dayCell);
        }
        
        console.log('✅ Calendario actualizado');
    },

    // ACTUALIZAR ESTADÍSTICAS DEL MES
    updateMonthStats() {
        const stats = HabitSystem.getMonthStats();
        
        console.log(`📈 Estadísticas del mes: ${stats.daysPresent} presentes, ${stats.daysAbsent} ausentes`);
        
        if (this.elements.daysPresent) {
            this.elements.daysPresent.textContent = stats.daysPresent;
        }
        
        if (this.elements.daysAbsent) {
            this.elements.daysAbsent.textContent = stats.daysAbsent;
        }
        
        if (this.elements.summaryText) {
            this.elements.summaryText.textContent = `Este mes estuviste presente ${stats.daysPresent} días.`;
        }
    },

    // ACTUALIZAR DISPLAY DEL MES
    updateMonthDisplay() {
        const today = new Date();
        const monthNames = [
            'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
            'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'
        ];
        
        const currentMonth = monthNames[today.getMonth()];
        const currentYear = today.getFullYear();
        
        console.log(`📅 Mostrando: ${currentMonth} ${currentYear}`);
        
        if (this.elements.currentMonth) {
            this.elements.currentMonth.textContent = `${currentMonth} ${currentYear}`;
        }
        
        const stats = HabitSystem.getMonthStats();
        if (this.elements.daysCompleted) {
            this.elements.daysCompleted.textContent = stats.daysPresent;
        }
    },

    // CARGAR HÁBITOS PERSONALES
    loadPersonalHabits() {
        console.log('📂 Cargando hábitos personales...');
        this.state.personalHabits = Storage.getPersonalHabits();
        console.log('✅ Hábitos personales cargados:', this.state.personalHabits);
        this.updatePersonalHabitsDisplay();
    },

    // ACTUALIZAR DISPLAY DE HÁBITOS PERSONALES
    updatePersonalHabitsDisplay() {
        if (!this.elements.personalHabitsList) {
            console.error('❌ Elemento personalHabitsList no encontrado');
            return;
        }
        
        console.log('🔄 Actualizando display de hábitos personales');
        
        this.elements.personalHabitsList.innerHTML = '';
        
        const today = HabitSystem.getTodayString();
        console.log('  Fecha de hoy:', today);
        
        if (this.state.personalHabits.length === 0) {
            console.log('  📭 No hay hábitos personales');
            const emptyMessage = document.createElement('div');
            emptyMessage.className = 'empty-message';
            emptyMessage.textContent = 'Aún no tienes hábitos personales. Agrega uno arriba.';
            this.elements.personalHabitsList.appendChild(emptyMessage);
            return;
        }
        
        this.state.personalHabits.forEach((habit, index) => {
            console.log(`  Procesando hábito personal ${index + 1}: "${habit}"`);
            
            const isCompleted = HabitSystem.isPersonalHabitComplete(habit);
            console.log(`    Estado: ${isCompleted ? '✅ Completado' : '⏳ Pendiente'}`);
            
            const habitElement = document.createElement('div');
            habitElement.className = 'personal-habit';
            habitElement.dataset.habitIndex = index;
            
            habitElement.innerHTML = `
                <div class="personal-habit-content">
                    <span class="habit-text">${habit}</span>
                    <button class="personal-declare-btn" data-habit-text="${habit}" 
                            ${isCompleted ? 'disabled' : ''}>
                        ${isCompleted ? '✅ Declarado' : '📝 Declarar'}
                    </button>
                </div>
                <div class="personal-status ${isCompleted ? 'completed' : ''}"></div>
            `;
            
            this.elements.personalHabitsList.appendChild(habitElement);
        });
        
        // Agregar event listeners a los botones de declaración personal
        const declareButtons = document.querySelectorAll('.personal-declare-btn');
        console.log(`  Botones de declaración encontrados: ${declareButtons.length}`);
        
        declareButtons.forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                const habitText = e.currentTarget.dataset.habitText;
                console.log(`  🎯 Clic en declarar hábito personal: "${habitText}"`);
                this.declarePersonalHabit(habitText);
            });
        });
        
        console.log('✅ Display de hábitos personales actualizado');
    },

    // DECLARAR HÁBITO PERSONAL
    declarePersonalHabit(habitText) {
        if (!habitText) {
            console.error('❌ Texto de hábito personal vacío');
            return;
        }
        
        console.log(`🎯 Iniciando declaración de hábito personal: "${habitText}"`);
        
        const today = HabitSystem.getTodayString();
        if (Storage.isPersonalHabitComplete(today, habitText)) {
            console.log(`⚠️ Hábito personal "${habitText}" ya declarado hoy`);
            this.showToast('Este hábito ya fue declarado hoy', 'warning');
            return;
        }
        
        this.state.selectedPersonalHabit = habitText;
        this.showPersonalVoiceModal(habitText);
    },

    // MOSTRAR MODAL DE VOZ PARA HÁBITOS PERSONALES
    showPersonalVoiceModal(habitText) {
        console.log(`🎤 Mostrando modal de voz para: "${habitText}"`);
        
        // Crear modal dinámico
        let modal = document.getElementById('personalVoiceModal');
        
        if (!modal) {
            console.log('  🆕 Creando nuevo modal de voz personal');
            modal = document.createElement('div');
            modal.id = 'personalVoiceModal';
            modal.className = 'modal';
            modal.innerHTML = `
                <div class="modal-content">
                    <h2>Declarar hábito personal</h2>
                    <p class="subtitle">Di "lo logré" para registrar</p>
                    
                    <div class="voice-interface">
                        <div class="recorder">
                            <div class="recorder-visual" id="personalRecorderVisual">
                                <div class="pulse"></div>
                            </div>
                            
                            <div class="instructions">
                                <p>Declarando: <strong id="personalHabitTitle">${habitText}</strong></p>
                                <div class="phrases">
                                    <span class="phrase">"Lo logré"</span>
                                    <span class="phrase">"Hecho"</span>
                                    <span class="phrase">"Cumplido"</span>
                                </div>
                            </div>
                        </div>
                        
                        <div class="controls">
                            <button id="startPersonalVoice" class="voice-btn">Hablar ahora</button>
                            <button id="cancelPersonalVoice" class="voice-btn secondary">Cancelar</button>
                        </div>
                    </div>
                    
                    <div class="status-message" id="personalVoiceStatus">Presiona el botón y habla</div>
                </div>
            `;
            document.body.appendChild(modal);
            
            // Configurar event listeners
            document.getElementById('startPersonalVoice').addEventListener('click', () => {
                console.log('🎤 Iniciando voz para hábito personal');
                this.startPersonalVoiceRecognition();
            });
            
            document.getElementById('cancelPersonalVoice').addEventListener('click', () => {
                console.log('❌ Cancelando voz para hábito personal');
                this.closePersonalVoiceModal();
            });
            
            modal.addEventListener('click', (e) => {
                if (e.target === modal) {
                    this.closePersonalVoiceModal();
                }
            });
        } else {
            // Actualizar el título del hábito
            const titleElement = document.getElementById('personalHabitTitle');
            if (titleElement) {
                titleElement.textContent = habitText;
            }
        }
        
        // Mostrar modal
        modal.classList.add('active');
        console.log('✅ Modal de voz personal mostrado');
    },

    // INICIAR RECONOCIMIENTO DE VOZ PERSONAL
    startPersonalVoiceRecognition() {
        if (!this.state.recognition) {
            console.error('❌ Reconocimiento de voz no disponible para hábitos personales');
            const statusElement = document.getElementById('personalVoiceStatus');
            if (statusElement) {
                statusElement.textContent = 'Reconocimiento de voz no disponible';
                statusElement.style.color = '#FF6B6B';
            }
            return;
        }
        
        if (this.state.isRecording) {
            console.log('⏸️ Deteniendo grabación personal...');
            this.stopPersonalVoiceRecognition();
            return;
        }
        
        try {
            console.log('🎤 Iniciando grabación de voz personal...');
            this.state.isRecording = true;
            
            // Configurar handlers específicos para hábitos personales
            this.state.recognition.onresult = (event) => {
                const transcript = event.results[0][0].transcript.toLowerCase().trim();
                console.log('🗣️ Voz personal detectada:', transcript);
                this.processPersonalVoiceCommand(transcript);
            };
            
            this.state.recognition.onend = () => {
                console.log('⏹️ Grabación personal finalizada');
                this.stopPersonalVoiceRecognition();
            };
            
            this.state.recognition.start();
            
            const visual = document.getElementById('personalRecorderVisual');
            const button = document.getElementById('startPersonalVoice');
            const status = document.getElementById('personalVoiceStatus');
            
            if (visual) {
                visual.classList.add('recording');
            }
            
            if (button) {
                button.textContent = 'Detener';
                button.style.background = '#FF6B6B';
            }
            
            if (status) {
                status.textContent = '🎤 Escuchando... Habla ahora';
                status.style.color = '#ffffff';
            }
            
            console.log('✅ Grabación de voz personal iniciada');
            
        } catch (error) {
            console.error('❌ Error al iniciar reconocimiento personal:', error);
            const status = document.getElementById('personalVoiceStatus');
            if (status) {
                status.textContent = 'Error. Intenta nuevamente.';
                status.style.color = '#FF6B6B';
            }
            this.state.isRecording = false;
        }
    },

    // PROCESAR COMANDO DE VOZ PERSONAL
    processPersonalVoiceCommand(transcript) {
        console.log('🔍 Procesando comando de voz personal:', transcript);
        
        const acceptedPhrases = ['lo logré', 'hecho', 'cumplido', 'listo', 'terminado'];
        const isAccepted = acceptedPhrases.some(phrase => 
            transcript.toLowerCase().includes(phrase)
        );
        
        if (!isAccepted) {
            console.log('❌ Frase personal no reconocida:', transcript);
            const statusElement = document.getElementById('personalVoiceStatus');
            if (statusElement) {
                statusElement.textContent = 'Frase no reconocida. Di "lo logré", "hecho" o "cumplido"';
                statusElement.style.color = '#FF6B6B';
            }
            return;
        }
        
        if (this.state.selectedPersonalHabit) {
            console.log(`✅ Frase personal aceptada, registrando: "${this.state.selectedPersonalHabit}"`);
            
            const success = HabitSystem.completePersonalHabit(this.state.selectedPersonalHabit);
            
            if (success) {
                // Actualizar UI
                this.updatePersonalHabitsDisplay();
                
                // Mostrar mensaje de éxito
                const statusElement = document.getElementById('personalVoiceStatus');
                if (statusElement) {
                    statusElement.textContent = `✅ Declarado: ${this.state.selectedPersonalHabit}`;
                    statusElement.style.color = '#58CC02';
                }
                
                console.log(`✅ Hábito personal registrado: "${this.state.selectedPersonalHabit}"`);
                
                // Cerrar modal después de un momento
                setTimeout(() => {
                    this.closePersonalVoiceModal();
                    this.showToast(`Hábito personal "${this.state.selectedPersonalHabit}" registrado`, 'success');
                }, 1500);
            } else {
                console.error('❌ Error registrando hábito personal');
                const statusElement = document.getElementById('personalVoiceStatus');
                if (statusElement) {
                    statusElement.textContent = 'Error al registrar. Intenta nuevamente.';
                    statusElement.style.color = '#FF6B6B';
                }
            }
        }
    },

    // DETENER RECONOCIMIENTO DE VOZ PERSONAL
    stopPersonalVoiceRecognition() {
        console.log('⏹️ Deteniendo reconocimiento de voz personal');
        this.state.isRecording = false;
        
        const visual = document.getElementById('personalRecorderVisual');
        const button = document.getElementById('startPersonalVoice');
        const status = document.getElementById('personalVoiceStatus');
        
        if (visual) {
            visual.classList.remove('recording');
        }
        
        if (button) {
            button.textContent = 'Hablar ahora';
            button.style.background = '';
        }
        
        if (status && !status.textContent.includes('Declarado')) {
            status.textContent = 'Presiona el botón y habla';
            status.style.color = '#888888';
        }
    },

    // CERRAR MODAL DE VOZ PERSONAL
    closePersonalVoiceModal() {
        console.log('✕ Cerrando modal de voz personal');
        const modal = document.getElementById('personalVoiceModal');
        if (modal) {
            modal.classList.remove('active');
        }
        this.stopPersonalVoiceRecognition();
        this.state.selectedPersonalHabit = null;
    },

    // AGREGAR HÁBITO PERSONAL
    addPersonalHabit() {
        const input = this.elements.newHabitInput;
        const habitText = input.value.trim();
        
        if (!habitText) {
            console.warn('⚠️ Intento de agregar hábito personal vacío');
            this.showToast('Escribe un hábito primero', 'warning');
            return;
        }
        
        console.log(`➕ Agregando hábito personal: "${habitText}"`);
        
        // Verificar si ya existe
        if (this.state.personalHabits.includes(habitText)) {
            console.log(`⚠️ Hábito personal ya existe: "${habitText}"`);
            this.showToast('Este hábito ya existe', 'warning');
            input.value = '';
            input.focus();
            return;
        }
        
        // Agregar a la lista
        this.state.personalHabits.push(habitText);
        Storage.savePersonalHabits(this.state.personalHabits);
        
        // Actualizar display
        this.updatePersonalHabitsDisplay();
        
        // Limpiar input
        input.value = '';
        input.focus();
        
        console.log(`✅ Hábito personal agregado: "${habitText}"`);
        this.showToast(`Hábito "${habitText}" agregado`, 'success');
    },

    // MOSTRAR MODAL DE HÁBITOS PERSONALES
    showPersonalModal() {
        console.log('📋 Abriendo modal de hábitos personales');
        this.elements.personalModal.classList.add('active');
        this.elements.newHabitInput.focus();
    },

    // CERRAR MODAL DE HÁBITOS PERSONALES
    closePersonalModal() {
        console.log('✕ Cerrando modal de hábitos personales');
        this.elements.personalModal.classList.remove('active');
        this.elements.newHabitInput.value = '';
    },

    // MOSTRAR PANTALLA
    showScreen(screenId) {
        console.log(`🔄 Mostrando pantalla: ${screenId}`);
        
        document.querySelectorAll('.screen').forEach(screen => {
            screen.classList.remove('active');
        });
        
        const screen = document.getElementById(screenId);
        if (screen) {
            screen.classList.add('active');
            
            if (screenId === 'calendarScreen') {
                this.updateCalendar();
                this.updateMonthStats();
            }
        }
    },

    // NAVEGAR A SECCIÓN
    navigateTo(section) {
        console.log(`🧭 Navegando a: ${section}`);
        
        switch (section) {
            case 'habits':
                this.showScreen('habitsScreen');
                break;
            case 'calendar':
                this.showScreen('calendarScreen');
                break;
            case 'personal':
                this.showPersonalModal();
                break;
            default:
                console.warn(`⚠️ Sección desconocida: ${section}`);
        }
    },

    // ESTABLECER ESTADO DE VOZ
    setVoiceStatus(message) {
        if (this.elements.voiceStatus) {
            this.elements.voiceStatus.textContent = message;
        }
    },

    // MOSTRAR TOAST NOTIFICATION
    showToast(message, type = 'info') {
        console.log(`💬 Toast [${type}]: ${message}`);
        
        // Crear toast si no existe
        let toast = document.getElementById('toastNotification');
        
        if (!toast) {
            toast = document.createElement('div');
            toast.id = 'toastNotification';
            toast.style.cssText = `
                position: fixed;
                bottom: 100px;
                left: 50%;
                transform: translateX(-50%) translateY(100px);
                background: ${type === 'success' ? '#58CC02' : type === 'warning' ? '#FFC107' : '#333'};
                color: white;
                padding: 12px 24px;
                border-radius: 8px;
                font-weight: 500;
                z-index: 2000;
                opacity: 0;
                transition: all 0.3s ease;
                max-width: 90%;
                text-align: center;
                box-shadow: 0 4px 12px rgba(0,0,0,0.3);
            `;
            document.body.appendChild(toast);
        }
        
        toast.textContent = message;
        toast.style.background = type === 'success' ? '#58CC02' : type === 'warning' ? '#FFC107' : '#333';
        
        // Mostrar
        setTimeout(() => {
            toast.style.transform = 'translateX(-50%) translateY(0)';
            toast.style.opacity = '1';
        }, 10);
        
        // Ocultar después de 3 segundos
        setTimeout(() => {
            toast.style.transform = 'translateX(-50%) translateY(100px)';
            toast.style.opacity = '0';
        }, 3000);
    }
};

// INICIALIZAR APLICACIÓN CUANDO EL DOM ESTÉ LISTO
document.addEventListener('DOMContentLoaded', () => {
    console.log('📄 DOM cargado, iniciando aplicación...');
    MindFlowApp.init();
    
    // Configurar reconocimiento de voz para hábitos base
    if (MindFlowApp.state.recognition) {
        MindFlowApp.state.recognition.onresult = (event) => {
            const transcript = event.results[0][0].transcript.toLowerCase().trim();
            MindFlowApp.processVoiceCommand(transcript);
        };
        
        MindFlowApp.state.recognition.onend = () => {
            MindFlowApp.stopVoiceRecognition();
        };
    }
    
    // Notificación diaria
    setTimeout(() => {
        const messages = [
            "Un momento basta hoy.",
            "Presencia antes que velocidad.",
            "Hazlo simple.",
            "Declara, no marques.",
            "La constancia es la clave."
        ];
        
        const randomMessage = messages[Math.floor(Math.random() * messages.length)];
        MindFlowApp.sendNotification("Retos Semanales", randomMessage);
    }, 5000);
    
    console.log('🎉 Aplicación completamente inicializada');
});

// REGISTRAR SERVICE WORKER
if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
        navigator.serviceWorker.register('service-worker.js')
            .then(registration => {
                console.log('✅ ServiceWorker registrado:', registration);
            })
            .catch(error => {
                console.log('❌ Error registrando ServiceWorker:', error);
            });
    });
}

// AGREGAR ESTILOS PARA TOAST (si no existen)
if (!document.getElementById('toast-styles')) {
    const style = document.createElement('style');
    style.id = 'toast-styles';
    style.textContent = `
        @keyframes slideUp {
            from { transform: translateX(-50%) translateY(100px); opacity: 0; }
            to { transform: translateX(-50%) translateY(0); opacity: 1; }
        }
        
        @keyframes slideDown {
            from { transform: translateX(-50%) translateY(0); opacity: 1; }
            to { transform: translateX(-50%) translateY(100px); opacity: 0; }
        }
        
        #toastNotification {
            animation: slideUp 0.3s ease, slideDown 0.3s ease 2.7s;
        }
    `;
    document.head.appendChild(style);
}