export const EXAM_DURATION_MS = 30 * 60 * 1000;

export type Question = { id: string; text: string };

export const QUESTIONS: Question[] = [
  {
    id: "q1",
    text: "Menciona las validaciones qué harías para ingresar una cuenta por pagar y garantizar la precisión en el registro",
  },
  { id: "q2", text: "¿Cómo analizas las variaciones en las cuentas por pagar mes a mes?" },
  { id: "q3", text: "¿Qué pasos sigues para realizar una depuración de cuentas por pagar?" },
  {
    id: "q4",
    text: "¿Cómo se realiza el registro contable de un anticipo a proveedores y su aplicación posterior? (Considerar en la narrativa CFDI y claves)",
  },
  {
    id: "q5",
    text: "Menciona las diferencias que existe entre el reconocimiento de un gasto según la norma contable y la norma fiscal",
  },
  {
    id: "q6",
    text: "¿Cuáles son las Normas de Información Financiera (NIF) más relevantes para el manejo de cuentas por pagar y menciona la razón?",
  },
  { id: "q7", text: "Menciona gastos que pueden ser capitalizables de propiedad, planta y equipo" },
  { id: "q8", text: "Menciona los requisitos fiscales clave para deducir viáticos:" },
  {
    id: "q9",
    text: "¿Cuáles son los requisitos fundamentales para la deducción de gastos y a su vez corresponda el acreditamiento de IVA?",
  },
  { id: "q10", text: "¿Cuáles son los requisitos para deducir y acreditar el IVA de mercancías importadas?" },
];

