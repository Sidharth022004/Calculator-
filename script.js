class Calculator {
    constructor() {
        this.currentOperand = '0';
        this.previousOperand = '';
        this.operation = undefined;
        this.memory = 0;
        this.shouldResetScreen = false;

        this.initializeElements();
        this.attachEventListeners();
        this.updateDisplay();
        this.initializeTheme();
    }

    initializeElements() {
        this.currentDisplay = document.getElementById('currentOperand');
        this.previousDisplay = document.getElementById('previousOperand');
        this.memoryIndicator = document.getElementById('memoryIndicator');
        this.themeToggle = document.getElementById('themeToggle');
    }

    attachEventListeners() {
        // Number buttons
        document.querySelectorAll('[data-number]').forEach(button => {
            button.addEventListener('click', () => {
                this.appendNumber(button.textContent);
            });
        });

        // Operation buttons
        document.querySelectorAll('[data-action]').forEach(button => {
            button.addEventListener('click', () => {
                const action = button.dataset.action;
                this.handleAction(action);
            });
        });

        // Keyboard support
        document.addEventListener('keydown', (e) => {
            this.handleKeyboard(e);
        });

        // Theme toggle
        this.themeToggle.addEventListener('change', (e) => {
            this.toggleTheme(e.target.checked);
        });
    }

    initializeTheme() {
        // Check for saved theme preference
        const savedTheme = localStorage.getItem('calculatorTheme');
        if (savedTheme === 'dark') {
            document.body.classList.add('dark-theme');
            this.themeToggle.checked = true;
        } else {
            document.body.classList.remove('dark-theme');
            this.themeToggle.checked = false;
        }
    }

    toggleTheme(isDark) {
        if (isDark) {
            document.body.classList.add('dark-theme');
            localStorage.setItem('calculatorTheme', 'dark');
        } else {
            document.body.classList.remove('dark-theme');
            localStorage.setItem('calculatorTheme', 'light');
        }
    }

    handleAction(action) {
        const actionMap = {
            'add': () => this.chooseOperation('+'),
            'subtract': () => this.chooseOperation('-'),
            'multiply': () => this.chooseOperation('×'),
            'divide': () => this.chooseOperation('÷'),
            'percentage': () => this.calculatePercentage(),
            'clear': () => this.clear(),
            'backspace': () => this.delete(),
            'equals': () => this.evaluate(),
            'mc': () => this.memoryClear(),
            'mr': () => this.memoryRecall(),
            'm-plus': () => this.memoryAdd(),
            'm-minus': () => this.memorySubtract()
        };

        if (actionMap[action]) {
            actionMap[action]();
        }
    }

    appendNumber(number) {
        if (number === '.' && this.currentOperand.includes('.')) return;
        if (this.shouldResetScreen) {
            this.currentOperand = '';
            this.shouldResetScreen = false;
        }

        if (number === '.' && this.currentOperand === '') {
            this.currentOperand = '0';
        }

        if (this.currentOperand === '0' && number !== '.') {
            this.currentOperand = number;
        } else {
            this.currentOperand += number;
        }

        this.updateDisplay();
    }

    chooseOperation(operation) {
        if (this.currentOperand === '') return;

        if (this.previousOperand !== '') {
            this.evaluate();
        }

        this.operation = operation;
        this.previousOperand = `${this.currentOperand} ${operation}`;
        this.currentOperand = '';
        this.updateDisplay();
    }

    evaluate() {
        let computation;
        const prev = parseFloat(this.previousOperand);
        const current = parseFloat(this.currentOperand);

        if (isNaN(prev) || isNaN(current)) return;

        switch (this.operation) {
            case '+':
                computation = prev + current;
                break;
            case '-':
                computation = prev - current;
                break;
            case '×':
                computation = prev * current;
                break;
            case '÷':
                if (current === 0) {
                    alert('Cannot divide by zero');
                    return;
                }
                computation = prev / current;
                break;
            default:
                return;
        }

        this.shouldResetScreen = true;
        this.currentOperand = computation.toString();
        this.operation = undefined;
        this.previousOperand = '';
        this.updateDisplay();
    }

    calculatePercentage() {
        const current = parseFloat(this.currentOperand);
        if (!isNaN(current)) {
            this.currentOperand = (current / 100).toString();
            this.updateDisplay();
        }
    }

    clear() {
        this.currentOperand = '0';
        this.previousOperand = '';
        this.operation = undefined;
        this.updateDisplay();
    }

    delete() {
        if (this.currentOperand.length > 1) {
            this.currentOperand = this.currentOperand.slice(0, -1);
        } else {
            this.currentOperand = '0';
        }
        this.updateDisplay();
    }

    // Memory functions
    memoryAdd() {
        const current = parseFloat(this.currentOperand);
        if (!isNaN(current)) {
            this.memory += current;
            this.updateMemoryIndicator();
        }
    }

    memorySubtract() {
        const current = parseFloat(this.currentOperand);
        if (!isNaN(current)) {
            this.memory -= current;
            this.updateMemoryIndicator();
        }
    }

    memoryRecall() {
        this.currentOperand = this.memory.toString();
        this.shouldResetScreen = true;
        this.updateDisplay();
    }

    memoryClear() {
        this.memory = 0;
        this.updateMemoryIndicator();
    }

    updateMemoryIndicator() {
        this.memoryIndicator.textContent = this.memory !== 0 ? 'M' : '';
    }

    updateDisplay() {
        this.currentDisplay.textContent = this.currentOperand;
        this.previousDisplay.textContent = this.previousOperand;
    }

    handleKeyboard(e) {
        // Prevent default browser shortcuts
        if (e.key === 'Backspace' || e.key === 'Delete' || e.key === 'Enter' ||
            e.key === 'Escape' || e.key === '+' || e.key === '-' ||
            e.key === '*' || e.key === '/' || e.key === '%' ||
            (e.key >= '0' && e.key <= '9') || e.key === '.') {
            e.preventDefault();
        }

        if (e.key >= '0' && e.key <= '9') {
            this.appendNumber(e.key);
        } else if (e.key === '.') {
            this.appendNumber('.');
        } else if (e.key === '+') {
            this.chooseOperation('+');
        } else if (e.key === '-') {
            this.chooseOperation('-');
        } else if (e.key === '*') {
            this.chooseOperation('×');
        } else if (e.key === '/') {
            this.chooseOperation('÷');
        } else if (e.key === 'Enter' || e.key === '=') {
            this.evaluate();
        } else if (e.key === 'Backspace' || e.key === 'Delete') {
            this.delete();
        } else if (e.key === 'Escape') {
            this.clear();
        } else if (e.key === '%') {
            this.calculatePercentage();
        }
    }
}

// Initialize calculator when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    new Calculator();
});