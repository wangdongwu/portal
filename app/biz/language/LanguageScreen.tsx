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

import React, { Component, ReactNode } from 'react';
import {
    FlatList,
    Image,
    StyleSheet,
    Text,
    TouchableOpacity,
    View
} from 'react-native';
import { RobotApi, triggerManager } from 'orionos-eve-core';
import { observer } from 'mobx-react';
import { RobotInfo } from '../../base/config/RobotInfo';
import { LanguageViewModel } from './LanguageViewModel';
import { ReportUtils } from '../../utils/ReportUtils';
import { RobotUtils } from '../../base/config/RobotUtils';
import { LanguageTrigger } from './LanguageTrigger';

const styles = StyleSheet.create({
    mainStyle: {
        width: '100%',
        height: '100%',
        flexDirection: 'column',
        justifyContent: 'flex-start',
        backgroundColor: '#e6000000'
    },

    itemStyle: {
        fontSize: 14.3,
        color: 'rgba(255,255,255,1)',
        alignSelf: 'center'
    },

    btnStyle: {
        marginBottom: 100,
        width: '80%',
        height: 35,
        borderRadius: 20,
        backgroundColor: 'rgba(255, 255, 255, 0.2)',
        alignSelf: 'center'
    },

    listStyle: {
        alignSelf: 'center',
    },

    text: {
        fontSize: 17,
        color: '#FFFFFF',
        alignSelf: 'center'
    }
});

triggerManager.addTrigger(new LanguageTrigger());

@observer
export class LanguageScreen extends Component {
    private viewModel: LanguageViewModel;
    private timeout: any;

    public constructor(props: any) {
        super(props);
        this.viewModel = new LanguageViewModel();
        console.log("FromMini","LanguageScreen init");
    }

    public componentDidMount(): void {
        clearTimeout(this.timeout);
        this.timeout = setTimeout(() => {
            ReportUtils.reportSwitchLanguage(2, '');
            this.viewModel.exit();
        }, 10 * 1000);
    }

    public componentWillUnmount(): void {
        clearTimeout(this.timeout);
    }

    public render(): React.ReactNode {

        return (
            <TouchableOpacity onPress={this.onClickBackground
            }
                              activeOpacity={1}>
                <View style={styles.mainStyle}>

                    <TouchableOpacity onPress={this.onClickBackground} activeOpacity={0.5}>
                        <Image style={{
                            width: 10, height: 20, position: 'absolute',
                            left: 20,
                            top: 20
                        }}
                               source={require('../../../img/language/back.png')}/>
                    </TouchableOpacity>
                    <Image style={{ alignSelf: 'center', width: 60, height: 60, marginTop: 55,}}
                           source={require('../../../img/language/translate_icon.png')}/>

                    <Text style={{ fontSize: 19, color: '#FFFFFF', alignSelf: 'center' }}>Change language</Text>

                    <FlatList
                        style={styles.listStyle}
                        contentContainerStyle={{ flexGrow: 1, justifyContent: 'center' }}
                        data={RobotInfo.supportLanguages}
                        renderItem={this._renderItem}
                        numColumns={1}
                        showsVerticalScrollIndicator={false}
                    />

                </View>
            </TouchableOpacity>
        );
    }

    private onClickBackground = () => {
        console.log('LanguageScreen click backgroud');
        ReportUtils.reportSwitchLanguage(2, '');
        this.viewModel.exit();
    };

    private onItemClick = (item) => {
        console.log('LanguageScreen click item');
        RobotInfo.language = item.code;
        ReportUtils.reportSwitchLanguage(1, item.code);

        RobotUtils.getInstance().initData().then((result) => {
            console.log(' LanguageScreen switch language init finish');
            this.viewModel.exit();
        });

    };

    private _renderItem = ({ item }): React.ReactChild => {
        return (
            <TouchableOpacity
                style={{
                    width: '100%',
                    height: 35,
                    marginBottom: 15,
                    paddingRight: 5,
                    paddingLeft: 15,
                    justifyContent: 'center'
                }}
                onPress={(): void => this.onItemClick(item)}
                activeOpacity={0.5}
            >
                <View style={{ flexDirection: 'row' }}>
                    <Image style={{
                        width: 15, height: 15, marginLeft: 5, alignSelf: 'center', marginRight: 20
                    }}
                           source={item.code == RobotInfo.language
                               ? require('../../../img/language/check.png') : require('../../../img/language/unchecked.png')}/>

                    {/*<Image style={{ width: 45, height: 30, marginRight: 20, marginLeft: 20, alignSelf: 'center' }}*/}
                    {/*source={item.flag}/>*/}
                    <Text style={styles.text}>{item.name}
                    </Text>

                </View>

            </TouchableOpacity>
        );
    };
}
