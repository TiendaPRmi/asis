// CONFIGURACIÓN
const API_KEY = "AIzaSyBi73TN5-kpvl0aS-m2ZIQiL-tLT2GSxK4"; 
const API_URL = `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${API_KEY}`;

// Elementos del DOM
const btnStart = document.getElementById('btn-start');
const userText = document.getElementById('user-text');
const assistantText = document.getElementById('assistant-text');
const statusText = document.getElementById('status-text');
const circle = document.getElementById('circle');

// Memoria de la conversación
let historial = [];

// Configurar Reconocimiento de Voz
const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
if (!SpeechRecognition) {
    alert("Tu navegador no soporta reconocimiento de voz. Prueba con Google Chrome.");
}
const recognition = new SpeechRecognition();
recognition.lang = 'es-ES';

// Al hacer clic en el botón
btnStart.addEventListener('click', () => {
    try {
        recognition.start();
        circle.className = 'circle listening';
        statusText.innerText = "Escuchando...";
    } catch (e) {
        console.log("Ya está escuchando...");
    }
});

// Cuando termina de escucharte
recognition.onresult = async (event) => {
    const transcript = event.results[0][0].transcript;
    userText.innerText = transcript;
    
    // Cambiar a modo "Pensando"
    circle.className = 'circle thinking';
    statusText.innerText = "La IA está pensando...";

    // Guardar lo que dijiste en el historial
    historial.push({ role: "user", parts: [{ text: transcript }] });

    // Consultar a Gemini
    const respuestaIA = await preguntarGemini();
    
    // Mostrar y hablar la respuesta
    assistantText.innerText = respuestaIA;
    circle.className = 'circle';
    statusText.innerText = "Respondiendo...";
    
    hablar(respuestaIA);
};

// Función para conectar con la API de Gemini
async function preguntarGemini() {
    try {
        const response = await fetch(API_URL, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                contents: historial // Enviamos todo el historial para que tenga memoria
            })
        });

        const data = await response.json();
        const textoFinal = data.candidates[0].content.parts[0].text;

        // Guardar la respuesta de la IA en el historial
        historial.push({ role: "model", parts: [{ text: textoFinal }] });

        return textoFinal;
    } catch (error) {
        console.error("Error:", error);
        return "Lo siento, tuve un problema al conectarme con mi servidor.";
    }
}

// Función para convertir texto a voz
function hablar(texto) {
    // Limpiar el texto de asteriscos o símbolos raros que a veces envía la IA
    const textoLimpio = texto.replace(/\*/g, '');
    
    const utterance = new SpeechSynthesisUtterance(textoLimpio);
    utterance.lang = 'es-ES';
    
    // Intentar buscar una voz en español
    const voices = window.speechSynthesis.getVoices();
    const vozEspañola = voices.find(v => v.lang.startsWith('es'));
    if (vozEspañola) utterance.voice = vozEspañola;

    window.speechSynthesis.speak(utterance);

    utterance.onend = () => {
        statusText.innerText = "Listo para escuchar";
    };
}