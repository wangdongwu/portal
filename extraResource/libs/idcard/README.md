### 文件系统

当前目录下的文件路径和机器人上的路径的对应关系是:   

`~/gov-ai-opk/extraResource/libs/` 对应 `/sdcard/robot/rndata/82267ed39a6233fe8db0a39605c7ef02/extra/libs/`

( 其中 82267ed39a6233fe8db0a39605c7ef02 是本opk的appid )

### 本地安装opk包

参考 https://doc.orionstar.com/blog/knowledge-base/%E5%8F%91%E5%B8%83%E4%B8%8E%E8%BF%AD%E4%BB%A3/

```shell
# step1. 打包
npm run pack

# step2. 将 dist 目录下的打包产物 .opk 文件上传到机器人
adb push /[项目根目录]/gov-ai-opk/dist/gov-ai-opk-略-82267ed39a6233fe8db0a39605c7ef02-略.opk /sdcard/robot/rndata/debug.opk
 
# step3. [针对豹小秘2]安装opk, 下面这行原封不动
adb shell am broadcast -a com.ainirobot.remotecontrolservice.rninstallfinish --es path /sdcard/robot/rndata/debug.opk  --es id "system_a111fbbbb02ec018d4ad79d1d63c7222"

# 卸载opk , 其中 82267ed39a6233fe8db0a39605c7ef02 是 需要卸载的opk的appid , 按需修改
adb shell am broadcast -a com.ainirobot.uninstall.plugin --es appid "82267ed39a6233fe8db0a39605c7ef02"
```

针对以上 step1 step2 step3 命令的批处理脚本位于项目根目录的 `pack.sh` , 直接执行即可(仅限mac系统).

### 相关命令

#### 查看 libs 目录下的文件列表

```shell
adb shell ls -lha /sdcard/robot/rndata/82267ed39a6233fe8db0a39605c7ef02/extra/libs
```

