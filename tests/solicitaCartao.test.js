// ==========================================
// IDENTIFICAÇÃO DO GRUPO
// ==========================================

// Informe o número do grupo:
const grupo = "INDIVIDUAL";

// Informe os nomes completos dos integrantes:
const integrantes = ["Gabriel Vasconcelos Andrade da Silva"];

console.log(`Executando testes do ${grupo}`);
console.log(`Integrantes: ${integrantes.join(", ")}`);

// ==========================================
// TESTES AUTOMATIZADOS
// ==========================================

const { consultarInadimplencia } = require("../src/consultaCliente");
const { solicitarCartao } = require("../src/solicitaCartao");

jest.mock("../src/consultaCliente");

describe("solicitarCartao", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe("A. Validação da idade", () => {
    test("1. idade inferior a 18 anos provoca a exceção esperada", () => {
      expect(() =>
        solicitarCartao("João Silva", 17, "12345678900", 3000)
      ).toThrow("Idade inválida");
    });

    test("2. idade não inteira provoca a exceção esperada", () => {
      expect(() =>
        solicitarCartao("João Silva", 18.5, "12345678900", 3000)
      ).toThrow("Idade inválida");
    });

    test("3. consultarInadimplencia NÃO é executada quando a idade é inválida", () => {
      expect(() =>
        solicitarCartao("João Silva", 16, "12345678900", 3000)
      ).toThrow("Idade inválida");
      expect(consultarInadimplencia).not.toHaveBeenCalled();
    });

    test("4. idade igual a 18 anos prossegue para a análise", () => {
      consultarInadimplencia.mockReturnValue(false);

      const resultado = solicitarCartao("João Silva", 18, "12345678900", 1500);

      expect(consultarInadimplencia).toHaveBeenCalledTimes(1);
      expect(resultado).toEqual({
        nome: "João Silva",
        modalidade: "Padrão",
        limite: 1500,
        motivo: "Solicitação aprovada"
      });
    });
  });

  describe("B. Consulta de inadimplência", () => {
    test("5. simular cliente inadimplente e verificar que a solicitação é negada", () => {
      consultarInadimplencia.mockReturnValue(true);

      const resultado = solicitarCartao("Maria Souza", 25, "11122233344", 8000);

      expect(resultado).toEqual({
        nome: "Maria Souza",
        modalidade: "Não aprovado",
        limite: 0,
        motivo: "Cliente possui inadimplência"
      });
    });

    test("6. verificar se o CPF informado é encaminhado corretamente para consultarInadimplencia", () => {
      consultarInadimplencia.mockReturnValue(false);
      const cpf = "98765432100";

      solicitarCartao("Carlos Lima", 30, cpf, 2000);

      expect(consultarInadimplencia).toHaveBeenCalledTimes(1);
      expect(consultarInadimplencia).toHaveBeenCalledWith(cpf);
    });

    test("7. verificar que a inadimplência impede a aprovação mesmo quando a renda permite cartão Premium (>= 5000)", () => {
      consultarInadimplencia.mockReturnValue(true);

      const resultado = solicitarCartao("Ana Paula", 40, "00011122233", 10000);

      expect(resultado).toEqual({
        nome: "Ana Paula",
        modalidade: "Não aprovado",
        limite: 0,
        motivo: "Cliente possui inadimplência"
      });
    });
  });

  describe("C. Análise da renda", () => {
    test("8. reprovação de cliente adimplente com renda inferior a R$ 1.500", () => {
      consultarInadimplencia.mockReturnValue(false);

      const resultado = solicitarCartao(
        "Pedro Alves",
        22,
        "12312312399",
        1499.99
      );

      expect(resultado).toEqual({
        nome: "Pedro Alves",
        modalidade: "Não aprovado",
        limite: 0,
        motivo: "Renda insuficiente"
      });
    });

    test("9. aprovação na modalidade Padrão com renda exatamente igual a R$ 1.500", () => {
      consultarInadimplencia.mockReturnValue(false);

      const resultado = solicitarCartao("Pedro Alves", 22, "12312312399", 1500);

      expect(resultado).toEqual({
        nome: "Pedro Alves",
        modalidade: "Padrão",
        limite: 1500,
        motivo: "Solicitação aprovada"
      });
    });

    test("10. aprovação na modalidade Padrão com renda de R$ 4.999,99", () => {
      consultarInadimplencia.mockReturnValue(false);

      const resultado = solicitarCartao(
        "Pedro Alves",
        22,
        "12312312399",
        4999.99
      );

      expect(resultado).toEqual({
        nome: "Pedro Alves",
        modalidade: "Padrão",
        limite: 1500,
        motivo: "Solicitação aprovada"
      });
    });

    test("11. aprovação na modalidade Premium com renda exatamente igual a R$ 5.000", () => {
      consultarInadimplencia.mockReturnValue(false);

      const resultado = solicitarCartao("Pedro Alves", 22, "12312312399", 5000);

      expect(resultado).toEqual({
        nome: "Pedro Alves",
        modalidade: "Premium",
        limite: 10000,
        motivo: "Solicitação aprovada"
      });
    });

    test("12. aprovação na modalidade Premium com renda superior a R$ 5.000", () => {
      consultarInadimplencia.mockReturnValue(false);

      const resultado = solicitarCartao("Pedro Alves", 22, "12312312399", 7500);

      expect(resultado).toEqual({
        nome: "Pedro Alves",
        modalidade: "Premium",
        limite: 10000,
        motivo: "Solicitação aprovada"
      });
    });
  });

  describe("D. Retorno da função", () => {
    test("13. verificar se o objeto retornado contém os campos nome, modalidade, limite e motivo", () => {
      consultarInadimplencia.mockReturnValue(false);

      const resultado = solicitarCartao("Julia Nunes", 28, "55566677788", 2000);

      expect(resultado).toHaveProperty("nome");
      expect(resultado).toHaveProperty("modalidade");
      expect(resultado).toHaveProperty("limite");
      expect(resultado).toHaveProperty("motivo");
      expect(Object.keys(resultado).sort()).toEqual(
        ["limite", "modalidade", "motivo", "nome"].sort()
      );
    });

    test("14. verificar se os espaços em branco no início e no final do nome são removidos", () => {
      consultarInadimplencia.mockReturnValue(false);

      const resultado = solicitarCartao(
        "  Julia Nunes  ",
        28,
        "55566677788",
        2000
      );

      expect(resultado.nome).toBe("Julia Nunes");
    });
  });
});
