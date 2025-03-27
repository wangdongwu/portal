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
    ImageBackground,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
    Dimensions
} from 'react-native';
import { RobotApi, RobotSettingApi,triggerManager } from 'orionos-eve-core';
import { observer } from 'mobx-react';
import { RobotInfo } from '../../base/config/RobotInfo';
import { LanguageViewModel } from './ViewModel';
import { LanguageTrigger } from './Trigger';
import { HomeModel, homeStore } from '../../model/HomeModel';
import { ReportUtils } from '../../utils/ReportUtils';
import { RobotUtils } from '../../base/config/RobotUtils';

const deviceHeight = Dimensions.get('screen').height;
const deviceWidth = Dimensions.get('screen').width;

const styles = StyleSheet.create({
    pageView: {
        width: "100%",
        height: "100%",
    },
    pageContent: { 
        flexDirection: "row", 
        justifyContent: "center", 
        flexWrap: "wrap" ,
        position: "relative",
        zIndex:9,
    },
    backHome:{ 
        width: 20, 
        height: 20, 
        position: "absolute", 
        left: 10, 
        top: 15, 
        zIndex: 999, 
        flexDirection: "row", 
        alignItems: "center", 
        flexWrap: "nowrap" 
    },
    title: { 
        color: "#fff", 
        textAlign: "center", 
        paddingVertical: 20, 
        width: "100%", 
        fontSize: 24 
    },
    list:{ 
        width: "70%", 
        flexDirection: "row", 
        flexWrap: "wrap", 
        height: deviceHeight - 74, 
    },
    dian: {
        width: 15,
        height: 15,
        borderRadius: 7.5,
        borderColor: "rgba(255,255,255,0.5)",
        borderWidth: 0.8,
        justifyContent: "center",
        alignItems: "center",
    },
    dian_contennt: {
        width: 7,
        height: 7,
        borderRadius: 3.5,
        backgroundColor: "#6bbfff"
    }
});

triggerManager.addTrigger(new LanguageTrigger());

@observer
export class ChooseLanguageScreen extends Component<{},{currentlanguage: string}> {
    private viewModel: LanguageViewModel;
    private timeout: any;
    
    public constructor(props: any) {
        super(props);
        this.viewModel = new LanguageViewModel();
        this.state = {
            currentlanguage: RobotInfo.language,
        }
        console.log("FromMini", "Screen init");
    }

    public componentDidMount(): void {
        console.log("homeStore.getBackgroundUrl()=====",homeStore.getBackgroundUrl())
        this.noOperationCountdown();
    }

    public componentWillUnmount(): void {
        clearTimeout(this.timeout);
    }

    public switchLanguage = (item: any) =>{
        console.log('LanguageScreen click item');
        RobotInfo.language = item.lang_code;
        ReportUtils.reportSwitchLanguage(1, item.lang_code);
        RobotSettingApi.setRobotString('robot_language',item.lang_code);

        RobotUtils.getInstance().initData().then((result) => {
            console.log(' LanguageScreen switch language init finish');
            clearTimeout(this.timeout);
            this.viewModel.exit();
        });
    }

    public noOperationCountdown = () =>{
        console.log("noOperationCountdown");
        clearTimeout(this.timeout);
        this.timeout = setTimeout(()=>{
            this.viewModel.exit();
            console.log("noOperationCountdown--1");
        },3000);
    }

    public renderItem = ({ item }) => {
        const {currentlanguage} = this.state;
        return (
            <View style={{ width: "100%", borderBottomWidth: 0.5, borderColor: "rgba(255,255,255,0.4)", }}>
                <TouchableOpacity key={item.lang_code} onPress={() => {
                    this.setState({
                        currentlanguage: item.lang_code,
                    });
                    this.switchLanguage(item)
                    console.log("currentlanguage====",item, currentlanguage)
                }} style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", paddingVertical: 12 }}>
                    <Text style={{ color: "#fff" }}>{item.lang_name}</Text>
                    <View style={[styles.dian, { borderColor: item.lang_code == currentlanguage ? "#6bbfff" : "#fff" }]}>
                        {item.lang_code == currentlanguage ? <View style={styles.dian_contennt}></View> : <></>}
                    </View>
                </TouchableOpacity>
            </View>
        )
    }

    public render(): React.ReactNode {
        const noOperationCountdown = this.noOperationCountdown;
        const {lang_list = []} = homeStore.getLangConfig();
        return (
            <>
                <ImageBackground source={{ uri: 'file://' + homeStore.getBackgroundUrl() }} style={{}}> 
                <View style={styles.pageView} onTouchMove={noOperationCountdown} onTouchStart={noOperationCountdown} onTouchEnd={noOperationCountdown}>
                    <View style={styles.pageContent}>
                        <TouchableOpacity style={styles.backHome} onPress={() => {
                            this.viewModel.exit();
                        }}>
                            <Image source={require('../../../img/img_back_btn.png')} style={{ width: "100%", height: "100%" }}></Image>
                        </TouchableOpacity>
                        <Text style={styles.title}>Choose Language</Text>
                        <View style={styles.list}>
                            <FlatList
                                data={lang_list}
                                renderItem={this.renderItem}
                                keyExtractor={(item,index) => item.lang_code}
                                showsVerticalScrollIndicator={false}
                                extraData={this.state}
                            />
                        </View>
                    </View>
                </View>
                </ImageBackground>
            </>
        );
    }


}
