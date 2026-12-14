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
# 變數
## 一般變數
```bash
a=123  //整數
b="hello world" //字串
c=( 1 2 3 4 5 )  //陣列
```
bash 中的變數預設為全域，宣告時格式一定要一樣，不能寫成 `a = 123`，不然一定會收到 command not found。調用變數時，一律要在變數名稱前加上 `$`，不然會被當成一般字串或是命令處理，~~恭喜又獲得一個 command not found~~

## 陣列
調用陣列內的參數：假設已經定義 `args=("--user" "spock" "file name.txt")`
```bash
echo "${args[0]}"     # 第一個元素：--user
echo "${args[2]}"     # 第三個元素：file name.txt
echo "${args[-1]}"    # 最後一個元素：file name.txt
"${args[@]}"          # 展開為多個獨立參數
"${args[*]}"          # 合併為單一字串
```

## 位置變數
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

## 其他特殊變數
- `$?`：回傳上一個指令的結束狀態，正常結束是 0。

## Back quote
在 linux 中，有時候需要執行一個指令並把結果存入某個變數，也就是 Command Sustitution 的語法，會將要執行的指令已 ` ` 包起來。因為使用上不便利，現在改成使用 `$()` 來執行 Command Sustitution。
```bash
#! /bin/bash
a=$(date +%F)
echo $a  # output:2026-12-13
```
# 四則運算
在 Bash 中有好幾種進行計算的方式，現在通常是使用最後兩個。
## expr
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

## $[...]
在早期開發 Linux 時為了棄用 `expr` 所開發的產物但是因為 `[...]` 太容易跟其他東西語法衝突，所以又被棄用了。
```bash
res=$[10 + 5 * 2]       # 20
```

## ((...))
是一個算術複合指令，能建立獨立的 C 語言風格整數運算環境，可以省略變數前的 $ 符號與繁瑣的跳脫字元，直接執行就地遞增（如 ((i++))）或數值比較。它不會輸出文字，而是將求值結果轉換為指令的結束狀態碼（非零為真、零為假），也可以用於 if、while 與 for 的數值邏輯控制。

## $((...))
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
# 判斷式
基本結構為 `if ... then ... elif ... then ... else ... fi`。條件測試通常使用 `[[ ... ]]`（字串與檔案測試）或 `(( ... ))`（純整數算術比較）。

## ((...))
內部語法與 C 語言非常相似，通常用於數學上的比較。
```bash
score=75

if (( score >= 90 )); then
  echo "A"
elif (( score >= 60 )); then
  echo "Pass"
else
  echo "Fail"
fi
```

## [[...]]
現代大部分 shell 支援這種語法，~~反正 bash 可以~~。因為他是 bash 中的保留字，使用時務必與判斷式保留空格。在舉例其語法之前，要先介紹在判斷式中特別的參數：

1. 檔案
- `-e`: 是否存在 (exist)
- `-d`: 爲目錄 (directory)
- `-f`: 一般檔案 (regular file)
- `-r`: 有 `read permission`
- `-w`: 有 `write permission`
- `-x`: 有 `execution permission`
- `-s`: 非空（檔案大小 > 0）
- `-L`: `symbolic link`（軟連結）

2. 數字
- `-gt`: 大於 (greater than)
- `-ge`: 大於等於 (greater than or equal)
- `-lt`: 小於 (less than)
- `-le`: 小於等於 (less than or equal)
- `-eq`: 等於 (equal)
- `-ne`: 不等於 (not equal)

3. 字串
- `-z`: 字串為空（長度為 0，zero）
- `-n`: 字串非空（長度 > 0，non-zero）
- `==` / `=`: 字串相等（右側不加引號時支援萬用字元 `Pattern Matching`，如 `*.sh`）
- `!=`: 字串不相等
- `=~`: 正則表達式匹配（Regular Expression，右側不可加引號）
- `<` / `>`: 依字典序（ASCII 順序）比較大小（在 `[[...]]` 中無需跳脫）

```bash
str="hello_world.sh"
file="/etc/hosts"
num=42

# 檔案與字串複合判斷（支援 &&, ||, !）
if [[ -f "$file" && -r "$file" ]]; then
  echo "檔案存在且可讀"
fi

# 字串長度與模式匹配
if [[ -s "$str" && "$str" == *.sh ]]; then
  echo "非空且為 sh 腳本"
fi

# 正則表達式匹配
if [[ "$str" =~ ^([a-z]+)_([a-z]+)\.sh$ ]]; then
  echo "匹配成功，前綴為：${BASH_REMATCH[1]}"
fi

# 數字判斷
if [[ "$num" -gt 10 && "$num" -le 50 ]]; then
  echo "數字介於 11 到 50 之間"
fi
```

## [...]
符合 POSIX 標準的條件測試語法，也就是說任何 shell 都可以使用。但他其實是一個指令，不是保留字，`[` 與 `]` 兩側必須保留空白。`[` 是指令名稱，`]` 是最後一個參數。裡面的變數都必須加上雙引號，而且蠻多參數都不支援的。算是弱化版的 `[[...]]`。
```bash
str="hello_world.sh"
file="/etc/hosts"
num=42

# 檔案判斷（與 [[...]] 相同，但變數必須加雙引號）
if [ -f "$file" ] && [ -r "$file" ]; then
  echo "檔案存在且可讀"
fi

# 字串判斷（等號用單個 =，且不支援 *.sh 萬用字元匹配）
if [ -n "$str" ] && [ "$str" = "hello_world.sh" ]; then
  echo "字串非空且完全相符"
fi

# 數字判斷
if [ "$num" -gt 10 ] && [ "$num" -le 50 ]; then
  echo "數字介於 11 到 50 之間"
fi
```

## Switch Case

# 迴圈
## for
for 迴圈可以用在陣列上，跟 python 幾乎相同語法。
```bash
for i in 0 1 2 3 4
do
  echo $i
done
# 0 1 2 3 4 (直的)

for i in {0..4}; do
  echo $i
done
# 0 1 2 3 4 (直的)

for i in {0..10..2}; do
  echo $i
done
# 0 2 4 6 8 10 (直的)

a=("Never" "gonna" "give" "you" "up")
for nggyu in ${a[*]}; do
  echo $nggyu
done
# Never gonna give you up (直的)
```
也用在檔案中，遍歷某個資料夾中的檔案。
```bash
for file in /the/path/to/dir/*; do
  echo $file
done
```
也可以使用與 C 語言類似的語法。
```bash
for ((i = 0 ; i <= 10 ; i++)); do
  echo "$i"
done
```
當然也可以遍歷某個指令的結果。指令的輸出結果會當作以空白為分隔的 array 處理。
```bash
for i in $(ls -al); do
  echo $i
done
```

## while

# 函數
