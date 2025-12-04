const mensaje = document.getElementById('mensaje');
const charCount = document.querySelector('.char-count');
const matrizMensaje = document.getElementById('matrizMensaje');
const k11 = document.getElementById('k11');
const k12 = document.getElementById('k12');
const k21 = document.getElementById('k21');
const k22 = document.getElementById('k22');
const btnEncriptar = document.getElementById('encriptar');
const btnDesencriptar = document.getElementById('desencriptar'); // Nuevo botón
const resultado = document.getElementById('resultado');

// Función auxiliar para módulo correcto en JavaScript (maneja negativos)
function mod(n, m) {
    return ((n % m) + m) % m;
}

// Función para encontrar el inverso multiplicativo modular
// Busca un número 'x' tal que (a * x) % m === 1
function modInverse(a, m) {
    a = mod(a, m);
    for (let x = 1; x < m; x++) {
        if (mod(a * x, m) === 1) {
            return x;
        }
    }
    return -1; // No existe inverso
}

// Actualizar contador de caracteres y matriz visual
mensaje.addEventListener('input', () => {
    const len = mensaje.value.length;
    charCount.textContent = `${len}/30`;
    mostrarMatrizMensaje();
});

function mostrarMatrizMensaje() {
    const texto = mensaje.value.toUpperCase().replace(/[^A-Z]/g, '');
    
    if (texto.length === 0) {
        matrizMensaje.textContent = '...';
        return;
    }
    
    const valores = texto.split('').map(char => char.charCodeAt(0) - 65);
    
    let matriz = '[';
    for (let i = 0; i < valores.length; i += 2) {
        if (i > 0) matriz += ' ';
        matriz += '[' + valores[i];
        if (i + 1 < valores.length) {
            matriz += ', ' + valores[i + 1];
        } else {
            matriz += ', ' + (valores.length % 2 === 0 ? '' : '23'); 
        }
        matriz += ']';
    }
    matriz += ']';
    
    matrizMensaje.textContent = matriz;
}

// Lógica para obtener y validar la clave
function obtenerClave() {
    const key = [
        [parseInt(k11.value) || 0, parseInt(k12.value) || 0],
        [parseInt(k21.value) || 0, parseInt(k22.value) || 0]
    ];
    
    // Validar si todo es cero (opcional, pero buena práctica)
    if (key[0][0] === 0 && key[0][1] === 0 && key[1][0] === 0 && key[1][1] === 0) {
        throw new Error('Ingresa una matriz clave válida');
    }
    return key;
}

function procesarTexto() {
    const texto = mensaje.value.toUpperCase().replace(/[^A-Z]/g, '');
    if (texto.length === 0) throw new Error('Ingresa un mensaje');
    
    let numeros = texto.split('').map(char => char.charCodeAt(0) - 65);
    if (numeros.length % 2 !== 0) numeros.push(23); // Padding 'X'
    return numeros;
}

// --- ENCRIPTACIÓN ---
btnEncriptar.addEventListener('click', () => {
    try {
        const key = obtenerClave();
        const numeros = procesarTexto();
        
        // Verificar determinante
        const det = mod((key[0][0] * key[1][1] - key[0][1] * key[1][0]), 26);
        if (det === 0 || modInverse(det, 26) === -1) {
            throw new Error(`La matriz no es invertible (Det = ${det}). No se podrá desencriptar.`);
        }

        let encriptado = '';
        for (let i = 0; i < numeros.length; i += 2) {
            const v1 = numeros[i];
            const v2 = numeros[i + 1];
            
            const c1 = mod((key[0][0] * v1 + key[0][1] * v2), 26);
            const c2 = mod((key[1][0] * v1 + key[1][1] * v2), 26);
            
            encriptado += String.fromCharCode(65 + c1);
            encriptado += String.fromCharCode(65 + c2);
        }
        
        resultado.classList.remove('error');
        resultado.textContent = encriptado;
        
    } catch (e) {
        resultado.textContent = e.message;
        resultado.classList.add('error');
    }
});

// --- DESENCRIPTACIÓN ---
btnDesencriptar.addEventListener('click', () => {
    try {
        const key = obtenerClave();
        const numeros = procesarTexto(); // Usamos el texto de la caja como input (ciphertext)

        // 1. Calcular Determinante
        const det = mod((key[0][0] * key[1][1] - key[0][1] * key[1][0]), 26);
        
        // 2. Calcular Inverso Modular del Determinante
        const detInv = modInverse(det, 26);
        
        if (detInv === -1) {
            throw new Error(`Error matemático: El determinante (${det}) no tiene inverso modular en mod 26. Cambia la clave.`);
        }

        // 3. Calcular Matriz Adjunta
        // Adj(A) = [[d, -b], [-c, a]]
        const adj = [
            [key[1][1], -key[0][1]],
            [-key[1][0], key[0][0]]
        ];

        // 4. Calcular Matriz Inversa: K^-1 = detInv * Adj(K) mod 26
        const invKey = [
            [mod(detInv * adj[0][0], 26), mod(detInv * adj[0][1], 26)],
            [mod(detInv * adj[1][0], 26), mod(detInv * adj[1][1], 26)]
        ];

        // 5. Desencriptar multiplicando Cifrado * Inversa
        let desencriptado = '';
        for (let i = 0; i < numeros.length; i += 2) {
            const v1 = numeros[i];
            const v2 = numeros[i + 1];
            
            const p1 = mod((invKey[0][0] * v1 + invKey[0][1] * v2), 26);
            const p2 = mod((invKey[1][0] * v1 + invKey[1][1] * v2), 26);
            
            desencriptado += String.fromCharCode(65 + p1);
            desencriptado += String.fromCharCode(65 + p2);
        }

        resultado.classList.remove('error');
        resultado.textContent = desencriptado;

    } catch (e) {
        resultado.textContent = e.message;
        resultado.classList.add('error');
    }
});