document.addEventListener('DOMContentLoaded', function () {
  // Base de dados simulada de ativos e telemetria Kyvora
  const ativosKyvora = [
    {
      id: 1,
      patrimonio: 'PAT-2026-0101',
      hostname: 'LAB01-PC01',
      localizacao: 'Laboratório de Design 01',
      hardware: 'Intel Core i7-13700 • 32GB RAM • RTX 3060 12GB • NVMe 1TB',
      status: 'Operante',
      cpuUso: 38,
      temperatura: 54,
      saudeDisco: 96,
      aptidoes: ['Design Gráfico', 'Desenvolvimento de Software', 'Uso Administrativo'],
      ultimaManutencao: '14/10/2026 — Limpeza interna e troca de pasta térmica',
      analiseIA: 'Desempenho estável. Hardware plenamente apto para renderização 3D, Adobe Creative Cloud e compilação pesada.'
    },
    {
      id: 2,
      patrimonio: 'PAT-2026-0108',
      hostname: 'LAB02-PC04',
      localizacao: 'Laboratório de Engenharia de Software',
      hardware: 'AMD Ryzen 7 5800X • 16GB RAM • GTX 1650 • SSD 512GB',
      status: 'Alerta Preventivo',
      cpuUso: 84,
      temperatura: 86,
      saudeDisco: 71,
      aptidoes: ['Desenvolvimento de Software', 'Uso Administrativo'],
      ultimaManutencao: '03/05/2026 — Atualização de BIOS e drivers',
      analiseIA: 'Atenção: Temperatura média da CPU acima de 85°C e desgaste acentuado no SSD (71%). Recomenda-se manutenção preventiva em até 7 dias para evitar falha térmica.'
    },
    {
      id: 3,
      patrimonio: 'PAT-2026-0115',
      hostname: 'LAB01-PC09',
      localizacao: 'Laboratório de Design 01',
      hardware: 'Intel Core i7-12700 • 32GB RAM • RTX 3060 12GB • NVMe 1TB',
      status: 'Não Operante',
      cpuUso: 0,
      temperatura: 0,
      saudeDisco: 18,
      aptidoes: ['Design Gráfico', 'Desenvolvimento de Software'],
      ultimaManutencao: '28/11/2026 — Chamado aberto: Falha crítica no setor de boot (NVMe)',
      analiseIA: 'Ativo inoperante. Telemetria apontou degradação crítica do armazenamento antes do desligamento. Substituição da unidade NVMe necessária.'
    },
    {
      id: 4,
      patrimonio: 'PAT-2026-0122',
      hostname: 'LAB03-PC12',
      localizacao: 'Laboratório de Informática Básica',
      hardware: 'Intel Core i5-11400 • 8GB RAM • Gráficos Integrados • SSD 256GB',
      status: 'Operante',
      cpuUso: 24,
      temperatura: 47,
      saudeDisco: 92,
      aptidoes: ['Uso Administrativo'],
      ultimaManutencao: '19/09/2026 — Higienização e verificação de rede',
      analiseIA: 'Equipamento saudável para navegação, pacotes Office e sistemas acadêmicos. Não recomendado para Design Gráfico ou IDEs pesadas devido ao limite de 8GB de RAM.'
    },
    {
      id: 5,
      patrimonio: 'PAT-2026-0130',
      hostname: 'LAB02-PC11',
      localizacao: 'Laboratório de Engenharia de Software',
      hardware: 'Intel Core i5-13500 • 16GB RAM • Gráficos Integrados • NVMe 512GB',
      status: 'Operante',
      cpuUso: 45,
      temperatura: 59,
      saudeDisco: 94,
      aptidoes: ['Desenvolvimento de Software', 'Uso Administrativo'],
      ultimaManutencao: '02/11/2026 — Padronização de imagem Linux/Windows',
      analiseIA: 'Ativo operante com excelente margem térmica. Atende perfeitamente containers Docker, bancos de dados locais e desenvolvimento web/mobile.'
    }
  ];

  // Referências do DOM
  const tabelaBody = document.getElementById('tabelaAtivosBody');
  const inputBusca = document.getElementById('inputBusca');
  const filtroStatus = document.getElementById('filtroStatus');
  const filtroCapacidade = document.getElementById('filtroCapacidade');
  const btnLimparFiltros = document.getElementById('btnLimparFiltros');
  const contadorResultados = document.getElementById('contadorResultados');
  const estadoVazio = document.getElementById('estadoVazio');

  // KPIs
  const kpiTotal = document.getElementById('kpiTotal');
  const kpiOperantes = document.getElementById('kpiOperantes');
  const kpiAlerta = document.getElementById('kpiAlerta');
  const kpiInoperantes = document.getElementById('kpiInoperantes');

  // Modal Bootstrap 5.0.2
  const modalElement = document.getElementById('modalDetalhesAtivo');
  const modalDetalhes = new bootstrap.Modal(modalElement);
  const modalDetalhesLabel = document.getElementById('modalDetalhesLabel');
  const modalDetalhesBody = document.getElementById('modalDetalhesBody');

  // Atualiza indicadores do topo
  function atualizarKPIs(lista) {
    kpiTotal.textContent = lista.length;
    kpiOperantes.textContent = lista.filter(a => a.status === 'Operante').length;
    kpiAlerta.textContent = lista.filter(a => a.status === 'Alerta Preventivo').length;
    kpiInoperantes.textContent = lista.filter(a => a.status === 'Não Operante').length;
  }

  // Retorna badge compatível com Bootstrap 5.0.2 (bg-* e text-*)
  function obterBadgeStatus(status) {
    if (status === 'Operante') {
      return '<span class="badge bg-success">Operante</span>';
    }
    if (status === 'Alerta Preventivo') {
      return '<span class="badge bg-warning text-dark">Alerta Preventivo</span>';
    }
    return '<span class="badge bg-danger">Não Operante</span>';
  }

  // Formata indicadores de telemetria
  function renderizarTelemetria(ativo) {
    if (ativo.status === 'Não Operante') {
      return '<span class="text-danger small fw-bold">Sem sinal de telemetria</span>';
    }

    const tempClass = ativo.temperatura >= 80 ? 'text-danger' : 'text-success';
    const discoClass = ativo.saudeDisco < 75 ? 'text-warning' : 'text-primary';

    return `
      <div class="telemetry-pill">
        <span>CPU: <strong>${ativo.cpuUso}%</strong></span> • 
        <span class="${tempClass}">Temp: ${ativo.temperatura}°C</span> • 
        <span class="${discoClass}">Disco: ${ativo.saudeDisco}%</span>
      </div>
    `;
  }

  // Renderiza linhas da tabela
  function renderizarTabela(dados) {
    tabelaBody.innerHTML = '';

    if (dados.length === 0) {
      estadoVazio.classList.remove('d-none');
      contadorResultados.textContent = 'Exibindo 0 ativos';
      return;
    }

    estadoVazio.classList.add('d-none');
    contadorResultados.textContent = `Exibindo ${dados.length} ${dados.length === 1 ? 'ativo' : 'ativos'}`;

    dados.forEach(ativo => {
      const badgesAptidao = ativo.aptidoes
        .map(perfil => `<span class="badge badge-aptidao">${perfil}</span>`)
        .join('');

      const tr = document.createElement('tr');
      tr.innerHTML = `
        <td>
          <div class="kyvora-patrimonio">${ativo.patrimonio} <span class="text-muted fw-normal">(${ativo.hostname})</span></div>
          <div class="kyvora-hardware-sub">${ativo.hardware}</div>
        </td>
        <td>${ativo.localizacao}</td>
        <td>${obterBadgeStatus(ativo.status)}</td>
        <td>${renderizarTelemetria(ativo)}</td>
        <td>${badgesAptidao}</td>
        <td><span class="small">${ativo.ultimaManutencao}</span></td>
        <td class="text-end">
          <button type="button" class="btn btn-sm kyvora-link-action btn-detalhes" data-id="${ativo.id}">
            Diagnóstico IA
          </button>
        </td>
      `;
      tabelaBody.appendChild(tr);
    });

    // Vincula eventos aos botões de detalhes
    document.querySelectorAll('.btn-detalhes').forEach(btn => {
      btn.addEventListener('click', function () {
        const idAtivo = Number(this.getAttribute('data-id'));
        abrirDetalhesAtivo(idAtivo);
      });
    });
  }

  // Filtra os ativos com base na busca e nos dropdowns
  function aplicarFiltros() {
    const termo = inputBusca.value.trim().toLowerCase();
    const statusSelecionado = filtroStatus.value;
    const capacidadeSelecionada = filtroCapacidade.value;

    const filtrados = ativosKyvora.filter(ativo => {
      const correspondeTexto =
        ativo.patrimonio.toLowerCase().includes(termo) ||
        ativo.hostname.toLowerCase().includes(termo) ||
        ativo.localizacao.toLowerCase().includes(termo) ||
        ativo.hardware.toLowerCase().includes(termo);

      const correspondeStatus =
        statusSelecionado === 'todos' || ativo.status === statusSelecionado;

      const correspondeCapacidade =
        capacidadeSelecionada === 'todos' || ativo.aptidoes.includes(capacidadeSelecionada);

      return correspondeTexto && correspondeStatus && correspondeCapacidade;
    });

    renderizarTabela(filtrados);
  }

  // Exibe detalhes e recomendação da IA no modal
  function abrirDetalhesAtivo(id) {
    const ativo = ativosKyvora.find(item => item.id === id);
    if (!ativo) return;

    modalDetalhesLabel.textContent = `${ativo.patrimonio} — ${ativo.hostname}`;

    const atendeDesign = ativo.aptidoes.includes('Design Gráfico')
      ? '<span class="badge bg-success">Atende plenamente</span>'
      : '<span class="badge bg-secondary">Não recomendado</span>';

    const atendeDev = ativo.aptidoes.includes('Desenvolvimento de Software')
      ? '<span class="badge bg-success">Atende plenamente</span>'
      : '<span class="badge bg-secondary">Não recomendado</span>';

    modalDetalhesBody.innerHTML = `
      <div class="row g-3 mb-3">
        <div class="col-md-6">
          <p class="mb-1 small text-muted">Localização</p>
          <p class="fw-bold mb-0">${ativo.localizacao}</p>
        </div>
        <div class="col-md-6">
          <p class="mb-1 small text-muted">Status Atual</p>
          <div>${obterBadgeStatus(ativo.status)}</div>
        </div>
        <div class="col-12">
          <p class="mb-1 small text-muted">Especificação de Hardware</p>
          <p class="fw-bold mb-0">${ativo.hardware}</p>
        </div>
      </div>

      <hr>

      <h6 class="fw-bold mb-3" style="color: var(--text-heading);">Capacidade por Perfil Acadêmico / Profissional</h6>
      <ul class="list-group mb-3">
        <li class="list-group-item d-flex justify-content-between align-items-center">
          <span>Design Gráfico (Modelagem, Edição e Renderização)</span>
          ${atendeDesign}
        </li>
        <li class="list-group-item d-flex justify-content-between align-items-center">
          <span>Desenvolvimento de Software (IDEs, Compilação, Containers)</span>
          ${atendeDev}
        </li>
      </ul>

      <div class="kyvora-ia-box">
        <h6 class="fw-bold mb-1" style="color: var(--accent-link);">Parecer Preditivo — Kyvora IA</h6>
        <p class="mb-2 small">${ativo.analiseIA}</p>
        <p class="mb-0 small text-muted"><strong>Histórico de Manutenção:</strong> ${ativo.ultimaManutencao}</p>
      </div>
    `;

    modalDetalhes.show();
  }

  // Listeners de filtros
  inputBusca.addEventListener('input', aplicarFiltros);
  filtroStatus.addEventListener('change', aplicarFiltros);
  filtroCapacidade.addEventListener('change', aplicarFiltros);

  btnLimparFiltros.addEventListener('click', function () {
    inputBusca.value = '';
    filtroStatus.value = 'todos';
    filtroCapacidade.value = 'todos';
    aplicarFiltros();
  });

  // Inicialização
  atualizarKPIs(ativosKyvora);
  renderizarTabela(ativosKyvora);
});