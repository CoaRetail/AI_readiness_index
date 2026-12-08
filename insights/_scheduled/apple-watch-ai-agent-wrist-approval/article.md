## Apple Watchで、どのAIエージェントが使えるようになったのか？

2026年12月に複数のパーソナルAIが手首向けに広がり、Claude・Muse・Siriが並び始めています。<a href="https://claude.com/changelog/claude-comes-to-apple-watch">Anthropicのchangelog</a>（2026年12月1日付）は「Claude is now available on Apple Watch」と述べ、Free・Pro・Max・Ultra・Team・Enterprise向けに音声会話の開始やアクション承認ができる、としています（Enterpriseは既定でオフでオーナーが有効化）。<a href="https://9to5mac.com/2026/12/01/anthropic-just-released-the-first-claude-app-for-apple-watch/">9to5Mac</a>（12月1日、Zac Hall）はApple Watch向け初のClaudeアプリと報じ、音声モードやモデル切替、ウォッチフェイス・コンプリケーションを挙げています。MetaのMuseは<a href="https://www.macrumors.com/2026/11/09/meta-muse-apple-watch/">MacRumors</a>（11月9日）や<a href="https://techcrunch.com/2026/11/10/metas-ai-agent-muse-lands-on-apple-watch-and-wear-os/">TechCrunch</a>（11月10日）が、2026年11月9日にApple Watchコンパニオンでテキスト・音声入力や通話ができる、と報じています（App Storeの16.1リリースノートは11月16日にウォッチでの音声通話を追記）。<a href="https://9to5mac.com/2026/12/07/apple-watch-keeps-getting-smarter-with-six-popular-app-launches/">9to5Macの12月7日まとめ</a>は、Claude（12月）・Muse（11月）に加え、watchOS 27の専用Siriアプリなど六つの人気アプリ起動を列挙しています。Appleの<a href="https://www.apple.com/os/watchos/">watchOS 27</a>は、Siriが個人コンテキストを理解しアプリでアクションを取ること、iPhoneで始めた質問をApple Watchで続けられる専用Siriアプリ、を説明しています。<a href="https://support.apple.com/guide/watch/get-started-with-siri-ai-gg3z5mqk2u1k/watchos">Appleサポート</a>は、Siri AIがwatchOS 27でベータ提供され、Series 9+/Ultra 2+/SE 3とApple Intelligence対応iPhone（15 Pro / 16以降）の組み合わせが必要で、日本語を含む言語に対応すると述べています。

専用端末の<a href="https://readiness.coaretail.com/insights/meta-muse-charm-beyond-the-browser/">AIエージェントはブラウザの外へ——Muse Charmが示す「画面を見ない取引」に事業者が用意すべき5つのこと</a>で述べたMuse Charm（米国のみ）とは別に、すでに身につけている時計へアプリを足すだけで同じ「画面を見ない依頼」が起きうる、という対比がここでの要点です。

## 手首のClaudeは何ができて、何ができないのか？

主に音声で会話を始め、ツール利用時に手首で承認する、という範囲です。

<a href="https://support.claude.com/en/articles/18637277-use-claude-for-apple-watch">Claudeヘルプセンター</a>は、次のように説明しています。

- 必要なもの：watchOS 26以降のApple Watchと、最新のClaude for iOSを入れたiPhone
- 再サインイン：おおよそ14日ごとに、iPhoneが近くにある状態で再サインインが必要
- iPhoneなしでの利用：Wi‑FiまたはセルラーがあればiPhoneがなくても動作
- セッションと設定：新規セッションの開始か最近のチャットの再開ができ、音声・言語・速度・モデルを設定できる
- コネクタの権限：位置・カレンダー・リマインダーはSettings &gt; ConnectorsでAlways/Ask/Neverを選べる。カレンダーは全カレンダーを選択した場合のみ、位置はTeamとEnterpriseでは使えない
- 作成・変更の制限：ウォッチからカレンダーイベントやリマインダーの作成・変更はできない

AirPodsなどと組み合わせれば画面をほとんど見ずに使える場面も想定できますが、AppleがウォッチとAirPodsの組み合わせ機能として公式に説明しているわけではありません。日本向けの提供開始日は、changelogとヘルプセンターには記載がありません。

## 手首の「承認カード」は、なぜ重要なのか？

小さな画面では「何を許すか」を短く見せるUIが、用事の完了と安全の両方を決めるからです。Claudeヘルプセンターは、メッセージ送信などツール利用で許可が要るときウォッチにカードが出る、と説明し、「Show details」のあと「Allow once」「Always allow」「Decline」を選べる、としています。位置・カレンダー・リマインダーだけは「Allow once」と「Decline」のみ、「Always allow」は接続済みツール全体に適用される、とも書いています。英語のClaudeでは声でyes/noと答えられる場合があり、Auto設定のチャットでは承認なしで動くアクションもある、と続けます。MetaのMuseは購入など敏感な操作の前に承認を求める、と<a href="https://about.fb.com/news/2026/09/introducing-muse-personal-ai-agent/">2026年9月の発表</a>が述べています。事業者側から見れば、顧客が手首でyes/noする直前に、金額・日時・取消条件・委任範囲が一目でわかるかどうかが、エージェントが店のフローをたどれるかと同じくらい効きます。Webページを読み比べる前提が薄れるほど、この承認段取りが取引の実質的なUIになります。

## Appleは開発者に何を開いたのか？（watchOS 27のFoundation Models）

ウォッチ上でLLM連携アプリを組むための土台を、Private Cloud Compute経由で開き始めています。<a href="https://developer.apple.com/videos/play/wwdc2026/241/">WWDC26「What's new in the Foundation Models framework」</a>は、Private Cloud ComputeによりFoundation Models frameworkをwatchOSへ持ち込める、watchOS 27から、と説明しています。<a href="https://developer.apple.com/videos/play/wwdc2026/8014/">watchOS Group Lab</a>は、ウォッチ上のFoundation ModelsはiPhone接続を要さないがネットワーク接続は要し、ウォッチ上でモデルは動かずPCCまたはLanguageModelプロトコル準拠のプロバイダを使う、としています。ラボではAppleのエンジニアが、ClaudeとGeminiの公式サポートについてベンダーから「coming soon」と聞いている、と話しました（出荷済み機能としての確定ではありません）。<a href="https://developer.apple.com/videos/play/wwdc2026/339/">「Bring an LLM provider to the Foundation Models framework」</a>は、LanguageModelプロトコルでほぼ任意のLLMを載せられ、iOS・macOS・visionOS・watchOSをサポートすると説明しています。アプリはクォータや接続断のフォールバックを設計する必要があり、ネットワーク遅延を前提にした体験が要ります。

## 画面を見ない依頼に、事業者は何を用意すべきか？（5項目）

顧客の用事が最後まで終わるための五つです。①<strong>発見</strong>——エージェントが事業者と機能を見つけられること（<a href="https://business.meta.com/news/a-new-way-for-businesses-and-personal-agents-to-work-together/">Meta for Business（2026年10月6日）</a>は推奨経路とAPIコネクタを勧め、フルページ閲覧は「slower and more brittle」と述べています。Personal Agent Protocol（Poppy）v1.0は<a href="https://sierra.ai/blog/releasing-poppy">2026年11月13日</a>に公開され、<a href="https://personalagentprotocol.org/">仕様サイト</a>は`/.well-known/poppy.json`での発見とOAuthでの読み取り専用/書き込み選択を定義しています）。②<strong>できることの宣言</strong>——予約・注文・返品など何を任せてよいかを機械可読に示す。③<strong>委任と本人性</strong>——誰の代理か、どこまでの権限か（PoppyのOAuth、Museの支出前承認、ClaudeのAllow once/Always allowの違いと同型の設計課題）。④<strong>承認の段取り</strong>——手首のカードに載せる金額・日時・取消条件を短く明確にする。⑤<strong>結果の検証</strong>——完了したか、確認番号・状態をエージェント経由で顧客に返せるか。手首では「頼む」と「承認する」が中心なので、店側の情報とAPIが直接たどれないと、音声で依頼しても途中で止まります。

## 日本の事業者は今、何から始められるのか？

Museは2026年10月23日から日本でアプリ提供が始まっており、<a href="https://about.fb.com/ja/news/2026/10/muse-personal-ai-agent-launches-in-japan/">日本向けニュースルーム</a>は国内コネクタを挙げます。Claude for Apple WatchはiPhone側のClaudeアプリとペアリングしたウォッチで使う仕組みです（日本向けの提供開始日は公式情報に記載がありません）。Charmのような専用端末を待たず、時計と音声で同じ依頼が増える前提で整えるのが現実的です。

返品・予約・照会の手順を構造化して公開する。エージェント識別とアクセス方針を社内で決める。`/.well-known/poppy.json`など発見用仕様を確認する。手首承認に載せる要約（金額・日時・取消条件）を先に設計する。エージェント経由の完了状態と確認番号を返す経路を用意する——顧客の用事が終わったかを先に設計する、という順で足していけます。

> **出典：** <a href="https://claude.com/changelog/claude-comes-to-apple-watch">Anthropic — Claude on Apple Watch</a>（一次・公式changelog）／<a href="https://support.claude.com/en/articles/18637277-use-claude-for-apple-watch">Claude Help — Apple Watch</a>（一次・公式ヘルプ）／<a href="https://9to5mac.com/2026/12/01/anthropic-just-released-the-first-claude-app-for-apple-watch/">9to5Mac Claude watch</a>（報道）／<a href="https://9to5mac.com/2026/12/07/apple-watch-keeps-getting-smarter-with-six-popular-app-launches/">9to5Mac six apps</a>（報道）／<a href="https://www.macrumors.com/2026/11/09/meta-muse-apple-watch/">MacRumors Muse watch</a>（報道）／<a href="https://techcrunch.com/2026/11/10/metas-ai-agent-muse-lands-on-apple-watch-and-wear-os/">TechCrunch Muse wearables</a>（報道）／<a href="https://www.apple.com/os/watchos/">Apple — watchOS 27</a>（一次・公式製品ページ）／<a href="https://support.apple.com/guide/watch/get-started-with-siri-ai-gg3z5mqk2u1k/watchos">Apple — Siri AI on Apple Watch</a>（一次・公式サポート）／<a href="https://developer.apple.com/videos/play/wwdc2026/241/">WWDC26 Foundation Models</a>（一次・Apple開発者セッション）／<a href="https://developer.apple.com/videos/play/wwdc2026/8014/">WWDC26 watchOS lab</a>（一次・Apple開発者ラボ）／<a href="https://developer.apple.com/videos/play/wwdc2026/339/">WWDC26 Bring an LLM provider</a>（一次・Apple開発者セッション）／<a href="https://business.meta.com/news/a-new-way-for-businesses-and-personal-agents-to-work-together/">Meta for Business 2026-10-06</a>（一次・公式）／<a href="https://about.fb.com/news/2026/09/introducing-muse-personal-ai-agent/">Meta — Introducing Muse</a>（一次・公式ニュースルーム）／<a href="https://personalagentprotocol.org/">Personal Agent Protocol</a>（一次・仕様）／<a href="https://sierra.ai/blog/releasing-poppy">Sierra — Releasing Poppy</a>（一次・公式ブログ）／<a href="https://about.fb.com/ja/news/2026/10/muse-personal-ai-agent-launches-in-japan/">Meta — Muse日本提供</a>（一次・公式ニュースルーム）