---
title: Basic Shell script (Bash)
description: Shell scirpt 的筆記
pubDate: "2026-12-14"
slug: basic-shell-script
category: Technology
tags:
  - Linux
cover: /assets/image/2025/12/picoCTF-SansAlpha/cover.webp
licenseName: CC-BY-SA 4.0
draft: true
---
# 變數
## 一般變數
```bash
a=123  # 整數
b="hello world" # 字串
c=( 1 2 3 4 5 )  # 陣列

declare -p a b c
```
```text
declare -- a="123"
declare -- b="hello world"
declare -a c=([0]="1" [1]="2" [2]="3" [3]="4" [4]="5")
```
Bash 中未使用 `local` 宣告的變數，在函數中也會是全域變數。賦值時等號兩側不能有空格，不能寫成 `a = 123`，否則會被當成命令執行。讀取變數值時通常要在名稱前加上 `$`，例如 `$a`；賦值左側則不加 `$`。

## 陣列
調用陣列內的參數：假設已經定義 `args=("--user" "spock" "file name.txt")`
```bash
printf '第一個元素：%s\n' "${args[0]}"
printf '第三個元素：%s\n' "${args[2]}"
printf '最後一個元素：%s\n' "${args[-1]}"
printf '使用 @ 展開：<%s>\n' "${args[@]}"
printf '使用 * 展開：<%s>\n' "${args[*]}"
```
```text
第一個元素：--user
第三個元素：file name.txt
最後一個元素：file name.txt
使用 @ 展開：<--user>
使用 @ 展開：<spock>
使用 @ 展開：<file name.txt>
使用 * 展開：<--user spock file name.txt>
```
`"${args[@]}"` 會將每個元素展開為獨立參數；`"${args[*]}"` 則會合併成一個字串，元素間以 `IFS` 的第一個字元分隔（預設是空格）。負索引需要較新的 Bash 版本。

## 位置變數
命令列由指令及其參數組成。腳本用位置參數接收輸入：`$1` 是第一個參數、`$2` 是第二個參數；第 10 個以後要使用 `${10}`、`${11}` 等寫法，因為 `$10` 會被解讀成 `$1` 後接字元 `0`。執行以下程式：
```bash
#! /bin/bash
echo "$1"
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

兩者都代表全部的位置參數；加上雙引號時，`"$*"` 會將它們合併成一個字串，而 `"$@"` 會保留每個參數為獨立的一個字。

## 其他特殊變數
- `$?`：回傳上一個指令的結束狀態，正常結束是 0。

## Back quote
在 Linux 中，有時候需要執行一個指令並把結果存入變數，這稱為 Command Substitution。舊式寫法用反引號（`` `...` ``）包住指令；較易閱讀與巢狀使用的寫法是 `$()`。
```bash
#! /bin/bash
a=$(date +%F)
printf '%s\n' "$a"
```
```text
2026-12-14
```
例如上方輸出是在 2026-12-14 執行時產生；實際日期會依執行時間改變。
# 四則運算
在 Bash 中有好幾種進行計算的方式；一般算術優先使用內建的 `((...))` 或 `$((...))`，不必啟動外部程式。
## expr
expr 是一個計算用的指令，會算出後方算式的值，因為他是一個指令所以算式中需要空格。
```bash
expr 1 + 1
expr 2 \* 2
```
```text
2
4
```
`expr` 是外部命令；要將計算結果存起來，可以使用 `$()`：
```bash
a=$(expr 1 + 1)
b=$(expr 2 \* 2)
printf 'a=%s b=%s\n' "$a" "$b"
```
```text
a=2 b=4
```
其中乘法的 `*` 需要跳脫，避免被 shell 當成檔名萬用字元。`expr` 並未正式棄用，但 Bash 算術語法通常更簡潔，也不必啟動外部命令。

## $[...]
`$[...]` 是 Bash 舊式的算術展開語法，已被棄用，應改用標準的 `$((...))`。
```bash
res=$[10 + 5 * 2]       # 20
printf '%s\n' "$res"
```
```text
20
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
printf 'sum=%s div=%s mod=%s pow=%s complex=%s\n' "$sum" "$div" "$mod" "$pow" "$complex"
```
```text
sum=13 div=3 mod=1 pow=1000 complex=36
```
# 判斷式
基本結構為 `if ... then ... elif ... then ... else ... fi`。Bash 中可使用 `[[ ... ]]` 做字串、檔案與數值測試，也可使用 `(( ... ))` 做整數算術與比較。

## ((...))
內部語法與 C 語言非常相似，通常用於整數算術與數值比較。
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
```text
Pass
```

## [[...]]
這是 Bash 語法，也受到 ksh、zsh 等 shell 支援，但不是 POSIX 標準語法（例如 dash 不支援）。在 `[[`、條件與 `]]` 之間要保留空格。在舉例其語法之前，先介紹常見的測試運算子：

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
- `=~`: 正則表達式匹配（Regular Expression，右側通常不整體加引號，否則會變成字面比對）
- `<` / `>`: 依目前 locale 的排序規則比較字串（在 `[[...]]` 中無需跳脫；若要 ASCII 順序，可設定 `LC_ALL=C`）

```bash
str="hello_world.sh"
file="/etc/hosts"
num=42

# 檔案與字串複合判斷（支援 &&, ||, !）
if [[ -f "$file" && -r "$file" ]]; then
  echo "檔案存在且可讀"
fi

# 字串非空與模式匹配
if [[ -n "$str" && "$str" == *.sh ]]; then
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
```text
檔案存在且可讀
非空且為 sh 腳本
匹配成功，前綴為：hello
數字介於 11 到 50 之間
```
如果想要偷懶，判斷式也有較省略的寫法。
```bash
file="/etc/hosts"
arg="hello"

# 條件成立時執行
[[ -f "$file" ]] && echo "檔案存在"

# 條件不成立時執行
[[ -n "$arg" ]] || echo "錯誤：缺少參數"
```
```text
檔案存在
```

## [...]
符合 POSIX 標準的條件測試語法。它通常是 shell 內建命令（也可有外部命令），不是保留字；`[` 是命令名稱，`]` 是最後一個參數，因此兩側必須保留空格。變數展開通常應加上雙引號，以避免分詞與檔名展開。它沒有 Bash `[[...]]` 的額外模式匹配與正規表示式語法。
```bash
str="hello_world.sh"
file="/etc/hosts"
num=42

# 檔案判斷（變數展開加上雙引號，避免分詞與檔名展開）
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
```text
檔案存在且可讀
字串非空且完全相符
數字介於 11 到 50 之間
```

## Switch Case
```bash
color="green"
case "$color" in
  red)
    echo "紅色"
    ;;
  blue | green)
    echo "藍色或綠色"
    ;;
  *)
    echo "其他顏色"
    ;;
esac
```
```text
藍色或綠色
```
`case` 常用於依變數值或命令列參數選擇不同處理分支。
# 迴圈
## for
`for` 迴圈可以依序走訪清單、brace expansion 的結果或陣列。
```bash
for i in 0 1 2 3 4
do
  echo "$i"
done

for i in {0..4}; do
  echo "$i"
done

for i in {0..10..2}; do
  echo "$i"
done

a=("Never" "gonna" "give" "you" "up")
for nggyu in "${a[@]}"; do
  echo "$nggyu"
done
```
也用在檔案中，遍歷某個資料夾中的檔案。
```bash
for file in /the/path/to/dir/*; do
  printf '%s\n' "$file"
done
```
輸出取決於該資料夾內實際存在的檔案。若目錄沒有任何符合項目，預設會保留未匹配的萬用字元字面值；可視需求設定 Bash 的 `nullglob`。
也可以使用與 C 語言類似的語法。
```bash
for ((i = 0 ; i <= 10 ; i++)); do
  echo "$i"
done
```

也可以用命令替換取得指令輸出，再交給 `for` 逐項處理。例如以下 `ls -al` 寫法：
```bash
for i in $(ls -al); do
  echo "$i"
done
```
輸出取決於目前目錄；`$(ls -al)` 的結果會經過 `IFS` 分詞與檔名展開，因此每一行會被拆成多個項目。這只適合示範命令替換與 `for` 的配合，不適合用來遍歷檔名；遍歷檔案請使用上面的 glob。若要逐行讀取文字，則可使用 `while IFS= read -r`。

## while
`while` 會在條件成立時重複執行區塊。以下兩種寫法分別使用字串／檔案測試語法與算術語法：
```bash
count=0
while [[ "$count" -lt 3 ]]; do
  echo "$count"
  ((count++))
done

count=0
while (( count < 3 )); do
  echo "$count"
  ((count++))
done
```

`[[` 與條件之間需要空格；`((...))` 內則是算術運算式。

# 函數
函數參數透過位置參數帶入。函數的 `return` 用來回傳結束狀態碼；若要傳回文字或數值，可輸出到標準輸出，再用 `$(...)` 擷取。函數內未宣告為區域變數的變數會沿用 Bash 的動態作用域規則；通常使用 `local` 宣告區域變數。
```bash
#! /bin/bash
add() {
  local sum=$(( $1 + $2 ))
  echo "$sum"
}

result=$(add 1 2)
echo "$result"
```
```text
3
```

在 bash 中也是可以寫遞迴式的。
```bash
#! /bin/bash
factorial() {
  local n="$1"
  [[ "$n" =~ ^[0-9]+$ ]] || { printf 'Error: expected a non-negative integer\n' >&2; return 2; }
  (( n == 0 )) && { echo "1"; return 0; }

  local prev
  prev=$(factorial "$((n - 1))") || return
  echo $((n * prev))
}
printf '%s\n' "$(factorial 5)"
```
```text
120
```
此範例會檢查輸入為非負整數，並拒絕負數或非整數。
# 自定義 command
## 解析 option
若指令支援 `-a`、需要參數的 `-b` 與 `-c` 等選項，可以用 `while` 遍歷位置參數，再用 `case` 判斷目前的 `$1`。`shift` 會移除第一個位置參數並讓其餘參數往前移，例如 `[0 1 2 3 4]` 經過一次 `shift` 會成為 `[1 2 3 4]`。
```bash
#! /bin/bash

# 如果沒有帶入參數，直接輸出錯誤訊息
[[ "$#" -gt 0 ]] || { printf 'Error: command needs an option\nUsage: cmd [-a] [-b arg] [-c]\n' >&2; exit 1; }


while [[ "$#" -gt 0 ]]; do
  case "$1" in
    -a)
      echo "$1 is a option"
      ;;

    -b)
      # 檢查後方是否有提供參數
      [[ "$#" -ge 2 ]] || { printf 'Error: Option %s requires an argument.\n' "$1" >&2; exit 1; }

      printf '%s is a option with %s parameter\n' "$1" "$2"
      shift
      ;;

    -c)
      echo "$1 is a option"
      ;;

    --)
      shift
      break
      ;;

    -*)
      printf 'Error: Unknown option %s\n' "$1" >&2
      exit 1
      ;;

    *)
      break
      ;;
  esac
  shift
done

for arg in "$@"; do
  printf 'remaining argument: %s\n' "$arg"
done
```
例如執行 `./demo.sh -a -b "hello world" -- -c`，會輸出：
```text
-a is a option
-b is a option with hello world parameter
remaining argument: -c
```
`--` 後方的 `-c` 留在位置參數中，不再當成選項解析。

這個手寫方法不會自動拆解合併短選項，例如 `-al`。可自行實作拆解，或使用 `getopts`；若還需要長選項，可考慮 GNU `getopt`。

## getopt
GNU `getopt`（例如 util-linux 提供的版本）可處理合併短選項與長選項；不同系統的 `getopt` 功能可能不同。常見參數如下：
- **-o** ：單一個字的選項如 `ab:c`，冒號表示 b 後面需要一個參數。
- **-l** ：長選項名稱以逗號分隔，如 `name:,alpha,beta`；冒號表示該選項需要參數。
- **-n** ：報錯時顯示的程式名稱
- -q ：quiet，抑制 `getopt` 的錯誤診斷訊息。
- **--** ：後面放解析的目標

```bash
#!/bin/bash

PARSED=$(getopt -o ab:c --long alpha,beta:,charlie -n "$0" -- "$@") || exit 1

# GNU getopt 會輸出 shell 引用過的參數；eval 用來還原這些引用
eval set -- "$PARSED"

while true; do
  case "$1" in
    -a|--alpha)
      echo "$1 is a option"
      shift
      ;;

    -b|--beta)
      printf '%s is a option with argument %s\n' "$1" "$2"
      shift 2
      ;;

    -c|--charlie)
      echo "$1 is a option"
      shift
      ;;

    --)
      # 遇到 getopt 插入的分隔符，移除 "--" 並跳出迴圈
      shift
      break
      ;;

    *)
      printf 'Error: unexpected argument %s\n' "$1" >&2
      exit 1
      ;;

  esac
done

for arg in "$@"; do
  printf 'argument: %s\n' "$arg"
done
```
執行 `./demo.sh -ac -b "hello world" "file name.txt"` 時，輸出為：
```text
-a is a option
-c is a option
-b is a option with argument hello world
argument: file name.txt
```
若使用未引用的 `set -- $PARSED` 重建參數，像 `"hello world"` 這種參數會被拆錯。GNU `getopt` 會輸出 shell 引用過的內容，必須正確還原；此範例的 `eval` 只適用於可信任的 GNU `getopt` 輸出。若只需要短選項，使用 `getopts` 通常更簡單。

## getopts
`getopts` 是 Bash 內建、也符合 POSIX 的選項解析工具，直接逐個讀取位置參數，不需要把參數重新拆成字串，因此可以正確保留帶空格的參數。它支援短選項與合併的短選項，但不支援 `--alpha` 這類長選項。

選項字串用來列出程式支援的選項；如果選項後面加上冒號，表示該選項需要一個參數。例如 `ab:c` 表示 `-a`、`-c` 不需要參數，而 `-b` 需要參數。以下例子在選項字串最前面加上 `:`，讓程式自行處理未知選項與缺少參數的錯誤：
```bash
#!/bin/bash

while getopts ":ab:c" opt; do
  case "$opt" in
    a)
      echo "-a is a option"
      ;;
    b)
      printf 'option -b with argument: %s\n' "$OPTARG"
      ;;
    c)
      echo "-c is a option"
      ;;
    :)
      printf 'Error: Option -%s requires an argument.\n' "$OPTARG" >&2
      exit 1
      ;;
    \?)
      printf 'Error: Unknown option -%s\n' "$OPTARG" >&2
      exit 1
      ;;
  esac
done

# getopts 結束後，移除已解析的選項，剩下的位置參數仍保留原樣
shift "$((OPTIND - 1))"

for arg in "$@"; do
  printf 'argument: %s\n' "$arg"
done
```
執行 `./demo.sh -ac -b "hello world" "file name.txt"` 時，輸出為：
```text
-a is a option
-c is a option
option -b with argument: hello world
argument: file name.txt
```

`-ac` 會依序解析成 `-a` 和 `-c`；`-b` 的參數會存入 `$OPTARG`，而 `"file name.txt"` 則會在解析後保留為一個位置參數。

`OPTIND` 是下一個待解析的位置參數索引，通常在 `getopts` 迴圈結束後用 `shift "$((OPTIND - 1))"` 移除已解析的選項。解析遇到 `--` 時會停止，因此也能用 `./demo.sh -a -- -b` 表示 `-b` 是一般參數，而不是選項。
