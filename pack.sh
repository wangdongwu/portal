#!/bin/bash

# ---------------------------------------------------------------
# 本脚本的作用是: 执行打包, 并将生成的opk通过usb调试推送到机器人设备并安装.
# 打包前会检测node版本, 安装前会检测设备连接状态以及卸载旧包.
# ---------------------------------------------------------------

cd $(pwd)

# 获取当前 Node.js 版本号
node_version=$(node -v)
# 注意: 需提前配置node版本为 12.10.0 , 不支持在本批处理文件中动态修改PATH ,
# 否则可能会在打包时报错==> Loading dependency graph...error `fsevents` unavailable (this watcher can only be used on Darwin)
# 原因推测可能是在打包过程中, 可能存在动态创建的多个shell运行上下文,导致环境变量不一致;

# 判断版本号是否以 v12 开头
if [[ $node_version == v12* ]]; then
    echo "node 版本 $node_version"
else
    echo "当前 Node.js 版本不是 v12 , 环境要求详见 https://doc.orionstar.com/blog/knowledge-base/%E7%8E%AF%E5%A2%83%E9%85%8D%E7%BD%AE/ "
    exit 0
fi

echo '开始执行打包'
npm run pack

num=$(adb devices | grep -c 'device$')
if [ "$num" -gt 0 ]; then
    echo "检测到 $num 个设备已连接"
else
    echo "未检测到任何设备, 取消安装"
    exit 0
fi

dist=$(pwd)/dist

ff=$(find $dist -name '*.opk')

if [ -n "$ff" ]; then
    echo "打包产物 $ff"
else
    echo "未检索到打包产物 .opk 文件, 取消安装"
    exit 0
fi

# true存在, false不存在
check_exist=$(adb shell "if [ -d /sdcard/robot/rndata/68a0bbfe8d4994568881f7162c8fa471 ]; then echo 'true'; else echo ''; fi")
if [ -n "$check_exist" ]; then
    echo "已存在旧包, 开始执行卸载"
    # (可选)可以先卸载旧包, 取消注释下面这行即可
    adb shell am broadcast -a com.ainirobot.uninstall.plugin --es appid "68a0bbfe8d4994568881f7162c8fa471"
    sleep 3
else
   echo "继续安装"
fi

pp="adb push $ff /sdcard/robot/rndata/debug.opk"
echo $pp
#alias pushFileOpkFileToRobot="$pp"
#pushFileOpkFileToRobot
$pp

adb shell am broadcast -a com.ainirobot.remotecontrolservice.rninstallfinish --es path /sdcard/robot/rndata/debug.opk  --es id "system_a111fbbbb02ec018d4ad79d1d63c7222"

echo
echo success
