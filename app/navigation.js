/*
 * Copyright (C) 2017 OrionStar Technology Project
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *      http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */

import React from 'react';
import { createAppContainer, createSwitchNavigator } from 'react-navigation';
import { triggerManager } from 'orionos-eve-core';
import { HomeScreen } from './biz/home/HomeScreen';
import { PreWakeUpScreen } from './biz/prewakeup/PreWakeUpScreen';
import { GoBackProvider } from './biz/goback/GoBackProvider';
import { LanguageScreen } from './biz/language/LanguageScreen';
import { App } from './App';

export const AppNavigator = createSwitchNavigator(
    {
        preWakeUp: PreWakeUpScreen,
        goBack: GoBackProvider,
        language: LanguageScreen,
        home: HomeScreen,
        wakeUp: App
    },
    {
        initialRouteName: 'wakeUp',
        mode: 'card',
        cardStyle: {
            backgroundColor: 'rgba(0,0,0,0)'
        },
        resetOnBlur: true,
        defaultNavigationOptions: ({ navigation }) => {
            triggerManager.setNavigation(navigation);
            const { routeName } = navigation.state;
            return {
                headerTransparent: true, // 控制透明
                headerTitleStyle: {
                    flex: 1, // 解决安卓机title不居中
                    textAlign: 'center', // 解决安卓机title不居中
                    fontSize: 15,
                    color: '#F7F7F7'
                },
                // header:()=>null,
                headerStyle: {
                    height: 38,
                    backgroundColor: '#f3f3f3'
                },
                gesturesEnabled: true,
                headerBackTitle: null
            };
        }
    }
);

const AppContainer = createAppContainer(AppNavigator);

export default AppContainer;
