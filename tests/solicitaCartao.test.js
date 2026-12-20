// ==========================================
// IDENTIFICAÇÃO DO GRUPO
// ==========================================

// Informe o número do grupo:
const grupo = 'GRUPO 04';

// Informe os nomes completos dos integrantes:
const integrantes = [
  'Juliett de Medeiros Correia Figueiredo',
  'Linderval Moura Matias',
  'Andre Felipe Silva Torres',
  'Alana Maria Brito Lucas',
  'Juan Carlos Oliveira da Costa',
  'Francisco Eduardo da Silva'
];

console.log(`Executando testes do ${grupo}`);
console.log(`Integrantes: ${integrantes.join(', ')}`);

// ==========================================
// TESTES AUTOMATIZADOS
// ==========================================

jest.mock('../src/consultaCliente');

const { consultarInadimplencia } = require('../src/consultaCliente');
const { solicitarCartao } = require('../src/solicitaCartao');

describe('Função solicitar cartão', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });
  describe('idade < 18', () => {
    test('provoca exceção', () => {
      expect(() => {
        solicitarCartao('juliett', 17, '12345678900', 4500);
      }).toThrow('Idade inválida');
    });

    test('não consulta inadimplência', () => {
      expect(() => {
        solicitarCartao('juliett', 17, '12345678900', 4500);
      }).toThrow();
      expect(consultarInadimplencia).not.toHaveBeenCalled();
    });
  });

  describe('idade não inteira', () => {
    const idadesInvalidas = [
      ['decimal', 23.5],
      ['string numérica', '26'],
      ['texto', 'trinta'],
      ['NaN', NaN],
      ['undefined', undefined],
      ['null', null]
    ];

    test.each(idadesInvalidas)('provoca exceção: %s', (_descricao, idade) => {
      expect(() => {
        solicitarCartao('juliett', idade, '12345678900', 4500);
      }).toThrow('Idade inválida');
    });

    test.each(idadesInvalidas)(
      'não faz a consulta de inadimplência: %s',
      (_descricao, idade) => {
        expect(() => {
          solicitarCartao('juliett', idade, '12345678900', 4500);
        }).toThrow();

        expect(consultarInadimplencia).not.toHaveBeenCalled();
      }
    );
  });

  describe('idade == 18', () => {
    test('segue para análise de inadimplência', () => {
      consultarInadimplencia.mockReturnValue(false); // garante que não dê undefined

      expect(() => {
        solicitarCartao('juliett', 18, '12345678900', 4500);
      }).not.toThrow();

      expect(consultarInadimplencia).toHaveBeenCalledWith('12345678900');
    });
  });

  // ==========================================
  // 3. B. Consulta de inadimplência (Linderval)
  describe('consulta de inadimplência', () => {
    test('nega a solicitação quando o cliente é inadimplente', () => {
      consultarInadimplencia.mockReturnValue(true);

      const resultado = solicitarCartao('Ana Silva', 30, '12345678900', 3000);

      expect(resultado.modalidade).toBe('Não aprovado');
      expect(resultado.limite).toBe(0);
    });

    test('encaminha o CPF informado corretamente para a consulta', () => {
      consultarInadimplencia.mockReturnValue(false);

      solicitarCartao('Ana Silva', 30, '98765432100', 3000);

      expect(consultarInadimplencia).toHaveBeenCalledTimes(1);
      expect(consultarInadimplencia).toHaveBeenCalledWith('98765432100');
    });

    test('impede aprovação mesmo com renda para cartão Premium', () => {
      consultarInadimplencia.mockReturnValue(true);

      const resultado = solicitarCartao('Ana Silva', 35, '11122233344', 8000);

      expect(consultarInadimplencia).toHaveBeenCalledWith('11122233344');
      expect(resultado.modalidade).toBe('Não aprovado');
      expect(resultado.limite).toBe(0);
    });
  });
  // ==========================================
  // 3. C. Análise da renda (André)
  describe('C. Análise da renda', () => {
    // 3-C.8 - Verificar a reprovação de um cliente adimplente com renda inferior a R$ 1.500.
    test('deve reprovar cliente adimplente com renda inferior a R$ 1.500', () => {
      consultarInadimplencia.mockReturnValue(false);

      const resultado = solicitarCartao(
        'John Lennon',
        19,
        '22233344455',
        1499.99
      );

      expect(resultado).toEqual({
        nome: 'John Lennon',
        modalidade: 'Não aprovado',
        limite: 0,
        motivo: 'Renda insuficiente'
      });
    });

    // 3-C.9 - Verificar a aprovação da modalidade Padrão com renda exatamente igual a R$ 1.500.
    test('deve aprovar modalidade Padrão com renda exatamente igual a R$ 1.500', () => {
      consultarInadimplencia.mockReturnValue(false);

      const resultado = solicitarCartao(
        'Paul MacCartney',
        19,
        '33344455566',
        1500
      );

      expect(resultado).toEqual({
        nome: 'Paul MacCartney',
        modalidade: 'Padrão',
        limite: 1500,
        motivo: 'Solicitação aprovada'
      });
    });

    // 3-C.10 - Verificar a aprovação da modalidade Padrão com renda de R$ 4.999,99.
    test('deve aprovar modalidade Padrão com renda de R$ 4.999,99', () => {
      consultarInadimplencia.mockReturnValue(false);

      const resultado = solicitarCartao(
        'George Harisson',
        22,
        '44455566677',
        4999.99
      );

      expect(resultado).toEqual({
        nome: 'George Harisson',
        modalidade: 'Padrão',
        limite: 1500,
        motivo: 'Solicitação aprovada'
      });
    });

    // 3-C.11 - Verificar a aprovação da modalidade Premium com renda exatamente igual a R$ 5.000.
    test('deve aprovar modalidade Premium com renda exatamente igual a R$ 5.000', () => {
      consultarInadimplencia.mockReturnValue(false);

      const resultado = solicitarCartao(
        'George Martin',
        54,
        '82467168920',
        5000
      );

      expect(resultado).toEqual({
        nome: 'George Martin',
        modalidade: 'Premium',
        limite: 10000,
        motivo: 'Solicitação aprovada'
      });
    });

    // 3-C.12 - Verificar a aprovação da modalidade Premium com renda superior a R$ 5.000.
    test('deve aprovar modalidade Premium com renda superior a R$ 5.000', () => {
      consultarInadimplencia.mockReturnValue(false);

      const resultado = solicitarCartao('Ringo Starr', 29, '12121212121', 8500);

      expect(resultado).toEqual({
        nome: 'Ringo Starr',
        modalidade: 'Premium',
        limite: 10000,
        motivo: 'Solicitação aprovada'
      });
    });
  });
  // ==========================================
  // 3. D. Retorno da função
  describe('D. Retorno da função', () => {
    // 3-D.13 - Verificar se o objeto retornado contém os campos nome, modalidade, limite e motivo.
    test('deve retornar objeto com nome, modalidade, limite e motivo', () => {
      consultarInadimplencia.mockReturnValue(false);

      const resultado = solicitarCartao(
        'Carlos Pereira',
        25,
        '12345678900',
        6000
      );

      expect(resultado).toHaveProperty('nome');
      expect(resultado).toHaveProperty('modalidade');
      expect(resultado).toHaveProperty('limite');
      expect(resultado).toHaveProperty('motivo');
    });

    // 3-D.14 - Verificar se os espaços em branco no início e no final do nome são removidos.
    test('deve remover espaços no início e no final do nome', () => {
      consultarInadimplencia.mockReturnValue(false);

      const resultado = solicitarCartao(
        '   Carlos Pereira   ',
        25,
        '12345678900',
        6000
      );

      expect(resultado.nome).toBe('Carlos Pereira');
    });
  });
});
