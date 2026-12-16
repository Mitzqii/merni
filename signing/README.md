# Chave de assinatura do APK

Este `debug.keystore` assina **todos** os APKs do MERNI.

Com a mesma chave em todo build, o Android aceita instalar a versão nova **por cima** da antiga, e o save fica onde está.

É uma chave de *debug*, com senha padrão `android`. Ela serve só para o jogo ser instalado fora da Play Store. **Não apague nem troque este arquivo:** se a chave mudar, cada versão nova vai exigir desinstalar a anterior.
