# EcoEscolha

Aplicação educativa para navegador com dois jogos para telas touch, computadores e celulares:

- **Vamos separar**: separação de resíduos em cinco recipientes.
- **Vamos comprar**: montagem de uma cesta de agricultura familiar respeitando o orçamento.

Não requer instalação de pacotes nem conexão para jogar. O jogo usa pictogramas; o administrador pode cadastrar imagens locais para os materiais de reciclagem. A carga inicial do jogo agrícola contém 36 produtos distribuídos nas oito categorias da planilha fornecida.

## Iniciar

Com Python instalado, execute na pasta do projeto:

```powershell
python -m http.server 8000 --bind 127.0.0.1
```

Abra `http://localhost:8000` no navegador. Mantenha o servidor em execução durante o uso. Use sempre o mesmo navegador, dispositivo e endereço: o catálogo, a senha e o vídeo são armazenados no `localStorage` da origem. Limpar os dados do navegador ou usar uma janela privada pode apagá-los. A biblioteca padrão do Python disponibiliza o servidor apenas para uso local nesta configuração.

## Como jogar: Vamos separar

O jogo sorteia dez itens distintos. Toque em um objeto e, em seguida, em um dos cinco recipientes: recicláveis secos, vidro, orgânicos, rejeitos ou eletrônicos. Durante a partida, **Desfazer escolha** devolve o último item descartado, deixando-o selecionado para escolher outro recipiente; **Reiniciar jogo** pede confirmação e sorteia dez itens novamente. A décima escolha encerra a partida e não pode ser desfeita. Após os dez descartes, os acertos e erros são apresentados; toque em um item para ver os detalhes e orientações. O botão de som pode ser usado para silenciar os efeitos. Em telas horizontais de pelo menos 800 × 600 pixels, as telas do jogador foram projetadas para caber sem rolagem; telas menores podem exigir rolagem. A administração pode exigir rolagem.

## Como jogar: Vamos comprar

Ajude a Dona Rosa a escolher os dez produtos de uma feira. Em cada partida, os produtos são sorteados conforme as cotas das categorias: duas opções de legumes, duas de frutas e uma de cada uma das outras categorias.

Cada produto pode ser comprado na feira orgânica do produtor, na cooperativa da agricultura familiar ou no supermercado, quando houver oferta disponível. Compare preços, distância e selos de agricultura familiar e produção orgânica sem estourar o orçamento. Toque no produto, escolha um canal e use o **✕** para remover ou trocar uma escolha. A reserva mostra o valor mínimo necessário para os produtos restantes.

Ao fechar a cesta, o resultado apresenta renda destinada ao produtor, trabalho no campo remunerado, dinheiro que permaneceu na região, famílias apoiadas, itens orgânicos, distância percorrida e projeção anual. A cesta também é comparada com uma referência. Partidas e renda simulada são acumuladas apenas neste dispositivo.

Preços, percentuais e distâncias do catálogo agrícola inicial são **ilustrativos**. Consulte a planilha `Catálogo do game Agricultura Familiar.xlsx` e substitua esses valores por dados locais com fonte antes de uma apresentação pública. Os parâmetros estão definidos em [agriculture.mjs](agriculture.mjs).

O recipiente de eletrônicos representa um **ponto de entrega**, não a coleta seletiva comum. Pilhas, baterias, lâmpadas e medicamentos podem exigir pontos específicos e não estão no catálogo inicial. A aceitação de materiais e a disponibilidade de compostagem variam por município.

## Administração

Abra o ícone de **engrenagem** antes de disponibilizar o totem e crie uma senha de pelo menos seis caracteres. Depois, use-a para cadastrar, editar ou excluir materiais, respeitando o mínimo de dez itens. Cada material possui um recipiente correto e uma classe de material. A classe associa o produto aos fatores ambientais usados no cálculo dos benefícios. O formulário aceita imagens PNG, JPEG, WebP e GIF de até 200 KB; todas ficam no armazenamento local, que tem limite de espaço. As imagens devem ser próprias ou ter licença adequada.

A senha é armazenada como hash com sal, mas **é apenas uma barreira simples**: alguém com acesso técnico ao navegador ou aos dados locais pode removê-la ou alterá-la. Não use uma senha importante. Apagar os dados do site também apaga catálogo, vídeo e senha. Não há sincronização entre dispositivos, recuperação de senha, backup ou autenticação de servidor.

Ao atualizar uma instalação anterior, os cinco novos produtos são adicionados uma única vez ao catálogo local, sem substituir itens existentes ou restaurar itens antigos excluídos. Se já houver um produto com o mesmo nome, ele será mantido sem duplicação.

O vídeo é opcional. Cadastre um link HTTPS do YouTube; na tela final, o visitante poderá assisti-lo em uma janela dentro do jogo. O player usa os parâmetros oficiais para ocultar controles e atalhos de teclado, e sua área incorporada restringe novas janelas e navegação da página principal. O jogo tenta iniciar o vídeo automaticamente; se o navegador bloquear, toque no vídeo para iniciá-lo. A reprodução exige internet e depende de o vídeo permitir incorporação; teste previamente no próprio totem. Fechar a janela interrompe a reprodução.

Essas medidas não impedem toda navegação: o YouTube controla o conteúdo e os links exibidos dentro do player e pode mostrar sugestões de vídeos do mesmo canal ao final. O jogo não consegue garantir o bloqueio completo da navegação pelo YouTube; configure e teste as restrições de navegação do quiosque sem bloquear os recursos necessários à reprodução.

Para uso público, configure o navegador e o sistema operacional em **modo quiosque**, com acesso restrito a outros aplicativos, navegação e atalhos, e teste as regras de rede e o player do YouTube antes do evento. A interface do jogo e a senha local não garantem esse bloqueio. Não use janela privada, pois ela pode apagar os cadastros ao ser fechada. No Windows, consulte [Configurar o modo quiosque do Microsoft Edge](https://learn.microsoft.com/en-us/deployedge/microsoft-edge-configure-kiosk-mode) e confirme que a conta do quiosque usa o mesmo perfil em que os materiais foram cadastrados.

## Pesos e indicadores

Os pesos iniciais são aproximações educativas por unidade, não medições. Na administração, os fatores de CO₂ equivalente, energia, água, árvores-equivalentes e matéria-prima são cadastrados **por quilograma efetivamente reciclado e por classe de material**. Ao cadastrar qualquer fator, informe a fonte e o cenário de comparação, além da localidade e da metodologia quando aplicável. Não há fatores ambientais pré-preenchidos.

A tela final soma os pesos dos objetos corretamente classificados, converte de gramas para quilogramas, aplica o fator da classe do material e multiplica por 365, supondo a mesma separação todos os dias. Para cada indicador, mostra quantos acertos possuem fator cadastrado e os respectivos cenários/fontes; itens sem fator não são tratados como impacto zero. A separação não garante coleta, reciclagem ou compostagem, e os valores não são resultados medidos.

O indicador de árvores usa a unidade **árvores-equivalentes**, pois sua interpretação depende da metodologia. “Árvores salvas” pode sugerir preservação de mata nativa mesmo quando o papel tem origem em florestas plantadas. O jogo não calcula automaticamente qualidade do ar ou poluição de rios.

Referências para avaliação metodológica e regras:

- [EPA: informações sobre o modelo WARM](https://www.epa.gov/waste-reduction-model/basic-information-about-waste-reduction-model)
- [EPA: documentação dos fatores por material e tratamento](https://www.epa.gov/waste-reduction-model/documentation-waste-reduction-model)
- [AGU: cartilha de coleta seletiva](https://www.gov.br/agu/pt-br/composicao/secretaria-geral-de-administracao-1/coleta-seletiva-solidaria/ColetaSeletivanaAGUVERSAOJUN25.pdf)

## Testes

Com Node.js instalado:

```powershell
node --test tests\domain.test.mjs tests\agriculture.test.mjs
```
