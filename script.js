             const MASTER_DATABASE = [
            { q: "Which property is used to change the background color?", o: ["color", "background-color", "bg-color", "style"], a: 1 },
            { q: "What is the correct way to select a class named 'box' in CSS?", o: ["#box", ".box", "*box", "box"], a: 1 },
            { q: "Which HTML tag is used to create a numbered list?", o: ["<ul>", "<li>", "<ol>", "<dl>"], a: 2 },
            { q: "In JavaScript, how do you write 'Hello World' in an alert box?", o: ["msg()", "alert()", "print()", "log()"], a: 1 },
            { q: "Which unit is based on the viewport width?", o: ["px", "rem", "em", "vw"], a: 3 },
            { q: "Which method joins two arrays in JavaScript?", o: ["push()", "concat()", "add()", "merge()"], a: 1 },
            { q: "What is the hex code for pure white?", o: ["#000", "#555", "#FFF", "#AAA"], a: 2 },
            { q: "Which property controls the space between items in Flexbox?", o: ["gap", "spacing", "margin", "padding"], a: 0 },
            { q: "Which HTML tag is used for the largest heading?", o: ["<head>", "<h6>", "<h1>", "<header>"], a: 2 },
            { q: "What does DOM stand for?", o: ["Data Object Mode", "Digital Order Master", "Document Object Model", "Direct Object Mapping"], a: 2 },
            { q: "How do you declare a variable in modern JavaScript?", o: ["var", "set", "const", "def"], a: 2 },
            { q: "Which tag is used for an image?", o: ["<pic>", "<img>", "<src>", "<icon>"], a: 1 },
            { q: "Which CSS property changes text color?", o: ["font-color", "text-color", "color", "style"], a: 2 },
            { q: "What is the result of '10' + 10 in JS?", o: ["20", "1010", "NaN", "Error"], a: 1 },
            { q: "Which CSS property controls text alignment?", o: ["align", "text-align", "justify", "float"], a: 1 },
            { q: "Which HTML attribute links to external CSS?", o: ["src", "ref", "href", "link"], a: 2 },
            { q: "Which JS loop runs at least once?", o: ["for", "while", "do...while", "foreach"], a: 2 },
            { q: "Which property adds a shadow to a box?", o: ["box-glow", "shadow", "box-shadow", "elevation"], a: 2 },
            { q: "What defines an element's transparency?", o: ["filter", "opacity", "alpha", "blur"], a: 1 },
            { q: "Which operator checks equality and type?", o: ["==", "=", "===", "!=="], a: 2 }
        ];

        let state = { currentSet: [], idx: 0, score: 0, points: 0, timer: null, time: 10, canSelect: true };

        const canvas = document.getElementById('bg-canvas');
        const ctx = canvas.getContext('2d');
        let particles = [];

        function initParticles() {
            canvas.width = window.innerWidth;
            canvas.height = window.innerHeight;
            particles = [];
            for (let i = 0; i < 80; i++) {
                particles.push({
                    x: Math.random() * canvas.width,
                    y: Math.random() * canvas.height,
                    vx: (Math.random() - 0.5) * 0.4,
                    vy: (Math.random() - 0.5) * 0.4,
                    size: Math.random() * 2
                });
            }
        }

        function drawFrame() {
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            ctx.fillStyle = "rgba(124, 58, 237, 0.5)";
            ctx.strokeStyle = "rgba(124, 58, 237, 0.1)";
            particles.forEach((p, i) => {
                p.x += p.vx; p.y += p.vy;
                if (p.x < 0 || p.x > canvas.width) p.vx *= -1;
                if (p.y < 0 || p.y > canvas.height) p.vy *= -1;
                ctx.beginPath(); ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2); ctx.fill();
                for (let j = i + 1; j < particles.length; j++) {
                    const p2 = particles[j];
                    const d = Math.hypot(p.x - p2.x, p.y - p2.y);
                    if (d < 180) {
                        ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(p2.x, p2.y); ctx.stroke();
                    }
                }
            });
            requestAnimationFrame(drawFrame);
        }

        window.addEventListener('resize', initParticles);
        initParticles(); drawFrame();

        function shuffle(array) {
            let currentIndex = array.length, randomIndex;
            while (currentIndex != 0) {
                randomIndex = Math.floor(Math.random() * currentIndex);
                currentIndex--;
                [array[currentIndex], array[randomIndex]] = [array[randomIndex], array[currentIndex]];
            }
            return array;
        }

        function beginSession() {
            // Fresh shuffle every time
            state.currentSet = shuffle([...MASTER_DATABASE]).slice(0, 5).map(q => JSON.parse(JSON.stringify(q)));
            state.idx = 0; state.score = 0; state.points = 0;
            showUI('quiz');
            renderStep();
        }

        function showUI(id) {
            document.querySelectorAll('section').forEach(s => s.classList.add('hidden'));
            document.getElementById(`screen-${id}`).classList.remove('hidden');
        }

        function exitToIntro() { clearInterval(state.timer); showUI('intro'); }

        function renderStep() {
            const q = state.currentSet[state.idx];
            if (!q) return;
            state.canSelect = true; state.time = 10;
            
            document.getElementById('step-label').textContent = `STEP: ${state.idx + 1} / 5`;
            
            // USE TEXTCONTENT TO PREVENT HTML TAGS FROM BREAKING VISIBILITY
            document.getElementById('question-text').textContent = q.q;
            
            const grid = document.getElementById('options-grid');
            grid.innerHTML = '';
            
            q.o.forEach((opt, i) => {
                const btn = document.createElement('button');
                btn.className = 'option-box w-full';
                const span = document.createElement('span');
                span.textContent = opt; // TEXTCONTENT AGAIN
                btn.appendChild(span);
                btn.onclick = () => processChoice(i);
                grid.appendChild(btn);
            });
            runClock();
        }

        function runClock() {
            if(state.timer) clearInterval(state.timer);
            const bar = document.getElementById('timer-bar');
            const display = document.getElementById('timer-display');
            state.timer = setInterval(() => {
                state.time -= 0.05;
                bar.style.width = (state.time / 10) * 100 + '%';
                display.textContent = Math.max(0, state.time).toFixed(1);
                if(state.time <= 0) { clearInterval(state.timer); processChoice(-1); }
            }, 50);
        }

        function processChoice(choiceIdx) {
            if(!state.canSelect) return;
            state.canSelect = false;
            clearInterval(state.timer);
            const q = state.currentSet[state.idx];
            const buttons = document.querySelectorAll('.option-box');
            if(choiceIdx === q.a) {
                state.score++; state.points += Math.round(state.time * 200) + 1000;
                buttons[choiceIdx].classList.add('correct');
            } else {
                if(choiceIdx !== -1 && buttons[choiceIdx]) buttons[choiceIdx].classList.add('incorrect');
                if(buttons[q.a]) buttons[q.a].classList.add('correct');
            }
            setTimeout(() => {
                state.idx++;
                if(state.idx < 5) renderStep();
                else renderSummary();
            }, 1200);
        }

        function renderSummary() {
            showUI('results');
            const percent = Math.round((state.score / 5) * 100);
            document.getElementById('result-percent').textContent = `${percent}%`;
            document.getElementById('result-correct').textContent = `${state.score} / 5`;
            document.getElementById('result-points').textContent = state.points;
        }
    