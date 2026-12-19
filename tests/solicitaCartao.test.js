// ==========================================
// IDENTIFICAÇÃO DO GRUPO
// ==========================================

// Informe o número do grupo:
const grupo = "GRUPO 04";

// Informe os nomes completos dos integrantes:
const integrantes = [
  "Juliett de Medeiros Correia Figueiredo",
  "Nome completo do aluno 2",
  "Nome completo do aluno 3"
];

console.log(`Executando testes do ${grupo}`);
console.log(`Integrantes: ${integrantes.join(", ")}`);

// ==========================================
// TESTES AUTOMATIZADOS
// ==========================================

jest.mock("../src/consultaCliente");

const { consultarInadimplencia } = require("../src/consultaCliente");
const { solicitarCartao } = require("../src/solicitaCartao");

describe("Função solicitar cartão", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });
  describe("idade < 18", () => {
    test("provoca exceção", () => {
      expect(() => {
        solicitarCartao("juliett", 17, "12345678900", 4500);
      }).toThrow("Idade inválida");
    });

    test("não consulta inadimplência", () => {
      expect(() => {
        solicitarCartao("juliett", 17, "12345678900", 4500);
      }).toThrow();
      expect(consultarInadimplencia).not.toHaveBeenCalled();
    });
  });

  describe("idade não inteira", () => {
    const idadesInvalidas = [
      ["decimal", 23.5],
      ["string numérica", "26"],
      ["texto", "trinta"],
      ["NaN", NaN],
      ["undefined", undefined],
      ["null", null]
    ];

    test.each(idadesInvalidas)("provoca exceção: %s", (_descricao, idade) => {
      expect(() => {
        solicitarCartao("juliett", idade, "12345678900", 4500);
      }).toThrow("Idade inválida");
    });

    test.each(idadesInvalidas)(
      "não faz a consulta de inadimplência: %s",
      (_descricao, idade) => {
        expect(() => {
          solicitarCartao("juliett", idade, "12345678900", 4500);
        }).toThrow();

        expect(consultarInadimplencia).not.toHaveBeenCalled();
      }
    );
  });

  describe("idade == 18", () => {
    test("segue para análise de inadimplência", () => {
      consultarInadimplencia.mockReturnValue(false); // garante que não dê undefined

      expect(() => {
        solicitarCartao("juliett", 18, "12345678900", 4500);
      }).not.toThrow();

      expect(consultarInadimplencia).toHaveBeenCalledWith("12345678900");
    });
  });
});
