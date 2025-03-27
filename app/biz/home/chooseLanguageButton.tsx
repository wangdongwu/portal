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

import React, { Component, ReactChild } from 'react';
import {
    DeviceEventEmitter,
    EmitterSubscription,
    Image,
    Modal, StyleSheet,
    Text,
    TouchableOpacity,
    TouchableWithoutFeedback,
    View
} from 'react-native';
import I18n from '../../source/res/I18n';
import { HomeViewModel } from './HomeViewModel';
import { RobotInfo } from '../../base/config/RobotInfo';
import { homeStore } from '../../model/HomeModel';

interface PrivacyButtonProps {
    buttonStyle?: any;
}

const styles = StyleSheet.create({
    button: {
        width: 56,
        height: 22,
        borderRadius: 11,
        backgroundColor:"rgba(255,255,255,0.15)",
        alignSelf: 'center',
        alignItems: 'center',
        justifyContent: 'center',
        position: 'absolute',
        top: 30,
        right: 27
    },

    text: {
        textAlign:"center",
        flex: 1,
        fontSize: 12,
        color: '#FFFFFF',
        alignSelf: 'center'
    },

    blackButton: {
        flex: 1,
        height: 35,
        borderRadius: 20,
        alignSelf: 'center',
        alignItems: 'center',
        justifyContent: 'center',
        marginRight: 5
    }

});

export interface LanguageProps {
    homeAction: HomeViewModel;
}

const Display = require('react-native-display').default;


export class LanguageButton extends Component<LanguageProps> {
    private homeAction: HomeViewModel;

    public constructor(props: LanguageProps) {
        super(props);
        this.homeAction = props.homeAction;
    }

    public componentDidMount(): void {

    }

    public componentWillUnmount(): void {

    }

    public render(): ReactChild | null {
        let currentlanguage = RobotInfo.language || "";
        if(currentlanguage.split("_")[0] == "zh" || currentlanguage.split("_")[0] == "en"){
            currentlanguage = currentlanguage[0].toLocaleUpperCase() + currentlanguage.substring(1);
        }else{
            currentlanguage = currentlanguage.split("_")[0];
            currentlanguage = currentlanguage[0].toLocaleUpperCase() + currentlanguage.substring(1);
        }
        console.log("currentlanguage==",currentlanguage)

        return (

            <TouchableOpacity style={[styles.button, currentlanguage.length > 2?{width:36 + 8 * currentlanguage.length}:{}]} onPress={() => {
                this.homeAction.switchChooseLanguage();
            }}>

                <View style={{ flexDirection: 'row' }}>
                    <Image style={{ width: 13, height: 13, marginRight: 5, marginLeft: 5, alignSelf: 'center' }}
                           source={require('../../../img/language/ic_earth.png')}/>
                    <Text style={styles.text}>{currentlanguage}
                    </Text>
                    <Image style={{
                        width: 3, height: 3, marginLeft: 5, marginRight: 5, alignSelf: 'center'
                    }}
                           source={require('../../../img/language/triangle.png')}/>
                </View>
            </TouchableOpacity>
        );
    }

}
