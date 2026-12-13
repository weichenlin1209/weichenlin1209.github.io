---
title: Basic Shell script (Bash)
description: Shell scirpt 的筆記
pubDate: "2026-12-13"
slug: basic-shell-script
category: Technology
tags:
  - Linux
cover: https://upload.wikimedia.org/wikipedia/commons/8/82/Gnu-bash-logo.svg?utm_source=en.wikipedia.org&utm_campaign=imageinfo&utm_content=original
licenseName: CC-BY-SA 4.0
draft: true
---
## 變數
### 一般變數
```bash
a=123  //整數
b="hello world" //字串
c=( 1 2 3 4 5 )  //陣列
```
bash 中的變數預設為全域，宣告時格式一定要一樣，不能寫成 `a = 123`，不然一定會收到 command not found。調用變數時，一律要在變數名稱前加上 `$`，不然會被當成一般字串或是命令處理，~~恭喜又獲得一個 command not found~~

### 陣列
調用陣列內的參數：假設已經定義 `args=("--user" "spock" "file name.txt")`
```bash
echo "${args[0]}"     # 第一個元素：--user
echo "${args[2]}"     # 第三個元素：file name.txt
echo "${args[-1]}"    # 最後一個元素：file name.txt
"${args[@]}"          # 展開為多個獨立參數
"${args[*]}"          # 合併為單一字串
```

### 位置變數
Linux 的指令組成為：`指令本人 參數1 參數2 ...`，如果需要接收參數就需要使用 `$index`。假如需要接收第 n 個參數，就是 `$n`。執行以下程式：
```bash
#! /bin/bash
echo $1
exit 0
```

```text
> ./example.sh 123
> 123
```

其中有幾個特別用法
- `$@`：回傳全部的位置參數
- `$*`：回傳全部的位置參數
- `$#`：回傳輸入參數個數
- `$0`：目前指令名稱
將以下程式儲存為 `demo.sh`
```bash
#! /bin/bash

printf '$0  : [%s]\n' "$0"

printf '$@  : '
printf '[%s] ' "$@"
printf '\n'

printf '$*  : '
printf '[%s] ' "$*"
printf '\n'

printf '$#  : '
printf '[%s] ' "$#"
printf '\n'
```

```text
>./demo.sh "hello world" foo bar
> $0  : [./demo.sh]
> $@  : [hello world] [foo] [bar] 
> $*  : [hello world foo bar] 
> $#  : [3]
```

這邊可以清楚的看到雖然 `$@` 與 `$*` 的功能完全相同，但在有加上雙引號時，`$*` 會將整串位置參數視為一個字串，而 `$@` 會將每個參數分開。

### 其他特殊變數
- `$?`：回傳上一個指令的結束狀態，正常結束是 0。

## Back quote
在 linux 中，有時候需要執行一個指令並把結果存入某個變數，也就是 Command Sustitution 的語法，會將要執行的指令已 ` ` 包起來。因為使用上不便利，現在改成使用 `$()` 來執行 Command Sustitution。
```bash
#! /bin/bash
a=$(date +%F)
echo $a  # output:2026-12-13
```
## 四則運算
在 Bash 中有好幾種進行計算的方式，現在通常是使用最後兩個。
### expr
expr 是一個計算用的指令，會算出後方算式的值，因為他是一個指令所以算式中需要空格。
```bash
expr 1 + 1  #2
```
如果要將計算結果存起來就必須使用 `$()`：
```bash
a=$(expr 1 + 1)
b=$(expr 2 \* 2)
```
其中要注意乘法需要將 `*` 變成跳脫字元，否則會出錯。

> 這個方法因為需要引用外部程式(`/usr/bin/expr`)，且需要建立子程式來處理，太浪費算力已被棄用。

### $[]
在早期開發 Linux 時為了棄用 `expr` 所開發的產物但是因為 `[...]` 太容易跟其他東西語法衝突，所以又被棄用了。
```bash
res=$[10 + 5 * 2]       # 20
```

### (())
是一個算術複合指令，能建立獨立的 C 語言風格整數運算環境，可以省略變數前的 $ 符號與繁瑣的跳脫字元，直接執行就地遞增（如 ((i++))）或數值比較。它不會輸出文字，而是將求值結果轉換為指令的結束狀態碼（非零為真、零為假），也可以用於 if、while 與 for 的數值邏輯控制。

### $(())
將 `(())` 的執行結果用 `$` 使結果可以放進變數中。
```bash
a=10
b=3

sum=$((a + b))          # 13
div=$((a / b))          # 3（整數除法，小數直接截斷）
mod=$((a % b))          # 1（取餘數）
pow=$((a ** b))         # 1000（次方）
complex=$(((a + 2) * b)) # 36（支援括號先算，乘法 * 不需跳脫）
```

## 迴圈
### for
### while
### switch case

## 判斷式

## 函數
