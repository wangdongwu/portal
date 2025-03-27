/** @format */

import { AppRegistry } from 'react-native';
import { DataCenterUtils } from 'orionos-eve-core';
import { name as appName } from './app.json';
import { appid } from './package';
import { App } from './app/App';
import { Intent } from './app/base/constant/Intent';
import { HomeScreen } from './app/biz/home/HomeScreen';
import { LanguageScreen } from './app/biz/language/LanguageScreen';
import { GoBackProvider } from './app/biz/goback/GoBackProvider';
import { AvatarProvider } from './app/biz/avatar/AvatarProvider';
import { PreWakeUpScreen } from './app/biz/prewakeup/PreWakeUpScreen';
import { ChargeProvider } from './app/biz/charge/ChargeProvider';
import { MotionProvider } from './app/biz/motion/MotionProvider';
import { ModuleHomeRide } from './app/data/ModuleHomeRide';
import { ModuleRemoteGreet } from './app/data/ModuleRemoteGreet';
import { ModuleSkillHome } from './app/data/ModuleSkillHome';
import { RobotInfo } from './app/base/config/RobotInfo';
import AppDebug from './app/AppDebug';
import { ChooseLanguageScreen } from "./app/biz/chooseLanguage/Screen";
import { FeatureConfig } from './app/base/config/FeatureConfig';

console.ignoredYellowBox = ['Warning: BackAndroid is deprecated. Please use BackHandler instead.', 'source.uri should not be an empty string', 'Invalid props.style key'];
console.disableYellowBox = true; // 关闭全部黄色警告

console.log('App index ' + appid);

DataCenterUtils.getInstance().registerModule(ModuleHomeRide.sModuleCode, new ModuleHomeRide());
DataCenterUtils.getInstance().registerModule(ModuleRemoteGreet.sModuleCode, new ModuleRemoteGreet());
DataCenterUtils.getInstance().registerModule(ModuleSkillHome.sModuleCode, new ModuleSkillHome());
RobotInfo.load();
FeatureConfig.load();

//注册场景
AppRegistry.registerConfig([{
    appKey: 'wakeUp',
    component: () => App,
    default: true,
    portal: true,
    priority: 3,
    ignoreConfig: true,
    appId: appid
}, {
    appKey: 'home',
    component: () => HomeScreen,
    priority: 3,
    ignoreConfig: true,
    appId: appid
}, {
    appKey: 'language',
    component: () => LanguageScreen,
    priority: 3,
    ignoreConfig: true,
    appId: appid
}, {
    appKey: 'goBack',
    component: () => GoBackProvider,
    priority: 3,
    ignoreConfig: true,
    appId: appid
}, {
    appKey: 'avatar',
    component: () => AvatarProvider,
    intent: [Intent.OPEN_REMOTE_CONTROL],
    systemIntent: [Intent.OPEN_REMOTE_CONTROL],
    appId: appid
}, {
    appKey: 'preWakeUp',
    component: () => PreWakeUpScreen,
    priority: 3,
    ignoreConfig: true,
    appId: appid
}, {
    appKey: 'idle',
    component: () => App,
    ignoreConfig: true,
    appId: appid
}, {
    appKey: 'charge',
    component: () => ChargeProvider,
    intent: [Intent.START_CHARGE_REMOTE, Intent.START_AUTO_CHARGE],
    systemIntent: [Intent.START_CHARGE_REMOTE, Intent.START_AUTO_CHARGE],
    priority: 0,
    ignoreConfig: true,
    appId: appid
}, {
    appKey: 'baseMotion',
    component: () => MotionProvider,
    intent: [Intent.TURN_HEAD],
    systemIntent: [Intent.TURN_HEAD],
    priority: 1,
    ignoreConfig: true,
    appId: appid
} ,{
    appKey: 'chooseLanguage',
    component: () => ChooseLanguageScreen,
    priority: 3,
    appId: appid,
}
]);

//单独运行测试需要
AppRegistry.registerComponent(appName, () => AppDebug);
