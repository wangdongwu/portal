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

import React, { Component } from 'react';
import { Image, ImageBackground, ScrollView, StyleSheet, Text, View } from 'react-native';
import { observer } from 'mobx-react';
import { HomeViewModel } from '../HomeViewModel';
import { homeStore } from '../../../model/HomeModel';
import CardItemView from './CardItemView';
import I18n from '../../../source/res/I18n';

const styles = StyleSheet.create({
    backgroundImage: {
        width: '100%',
        height: '100%',
        position: 'absolute'
    },
    imageStyle: {
        width: 100,
        height: 60,
        marginLeft: 15,
        marginBottom: 8
    },
    tipsTitle: {
        fontSize: 25,
        marginLeft: 15,
        marginBottom: 15,
        color: 'white'
    },
    navigation: {
        flexDirection: 'row',
        marginLeft: 15,
        marginBottom: 8
    },
    navigationItem: {
        flexDirection: 'column',
        marginRight: 50,
        textAlign: 'left',
        marginBottom: 8
    },
    navigationRowItem: {
        flexDirection: 'row',
        marginRight: 50,
        textAlign: 'left',
        marginBottom: 8
    },
    tipsRow: {
        flexDirection: 'row',
        fontSize: 20,
        alignSelf: 'flex-start',
        marginRight: 50,
        marginBottom: 8,
        color: 'white'
    },
    tips: {
        fontSize: 20,
        alignSelf: 'flex-start',
        marginBottom: 8,
        color: 'white'
    },
    scViewTouchStyleFirst: {
        flex: 1,
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginRight: 3,
        marginLeft: 5
    },
    scViewTouchStyleItem: {
        flex: 1,
        marginLeft: 3,
        marginRight: 3,
        flexDirection: 'column',
        justifyContent: 'space-between'
    },
    scrollViewHorizontalContainer: {
        flex: 1,
        justifyContent: 'center'
    },
    FaceParticleView: {
        width: '100%',
        height: '100%',
        position: 'absolute'
    }
});

export interface CardViewProps {
    homeAction?: HomeViewModel;
    onLoad: any;
}

const notRecognizedTip = I18n.t('takeMeThere');
@observer
export class CardView extends Component<CardViewProps> {
    private homeAction?: HomeViewModel;
    private skillImageMap: string[];

    public constructor(props: CardViewProps) {
        super(props);
        this.homeAction = props.homeAction;
        this.skillImageMap = [
            require('../../../../img/home/home_card_default_img.png')
        ];

    }
    public componentDidMount(): void {

    }

    public componentWillUnmount(): void {

    }

    public render(): React.ReactChild | null {
        return (
            <ImageBackground
                style={styles.backgroundImage}
                source={{ uri: 'file://' + homeStore.getBackgroundUrl() }}
                onLoad={this.props.onLoad}
            >
                {homeStore.getTitleBarType() === 'text' ? this._titleTextView() : this._titleImageView()}

                <View
                    style={{
                        marginLeft: 29,
                        marginTop: 13,
                        height: 345,
                        width: 490
                    }}
                >
                    {console.log("CardView getSkillArray",homeStore.getSkillArray().length)}
                    {homeStore.getSkillArray().length <= 8 ?
                        <ScrollView
                            horizontal={false}
                            showsHorizontalScrollIndicator={false}
                            overScrollMode={'never'}
                        >
                            {this._renderScroolItem2(homeStore.getSkillArray())}
                        </ScrollView>
                        :
                        <ScrollView
                            horizontal={true}
                            showsHorizontalScrollIndicator={false}
                            overScrollMode={'never'}
                        >
                            {this._renderScroolItem(homeStore.getSkillArray())}
                        </ScrollView>
                    }

                </View>
            </ImageBackground>
        );
    }

    // 按列排序
    private _renderScroolItem (skillArray: any): React.ReactElement[] | null {
        console.log("_renderScroolItem",skillArray);
        let length = skillArray.length;
        if (length < 1) {
            return null;
        }
        let itemArray = [];
        for (let i = 0; i < length -1; i += 2) {
            itemArray.push(
                <View style={{ flexDirection: 'column'}}>
                    {/*<Text>123</Text>*/}
                    {this._renderScroolItemChild(skillArray[i],i)}
                    {this._renderScroolItemChild(skillArray[i+1],i+1)}
                </View>
            );
        }
        if (length % 2 === 1) {
            itemArray.push(
                <View>
                    {this._renderScroolItemChild(skillArray[length - 1],length-1)}
                </View>
            )
        }
        return itemArray;
    }

    // 按行排序
    private _renderScroolItem2 (skillArray: any): React.ReactElement[] | null {
        console.log("_renderScroolItem2",skillArray);
        let length = skillArray.length;
        if (length < 1) {
            return null;
        }
        let itemArray = [];
        for (let i = 0; i < length -3; i += 4) {
            itemArray.push(
                <View style={{ flexDirection: 'row'}}>
                    {/*<Text>123</Text>*/}
                    {this._renderScroolItemChild(skillArray[i],i)}
                    {this._renderScroolItemChild(skillArray[i+1],i+1)}
                    {this._renderScroolItemChild(skillArray[i+2],i+2)}
                    {this._renderScroolItemChild(skillArray[i+3],i+3)}
                </View>
            );
        }
        if (length % 4 === 1) {
            itemArray.push(
                <View style={{ flexDirection: 'row'}}>
                    {this._renderScroolItemChild(skillArray[length - 1],length-1)}
                </View>
            )
        }
        if (length % 4 === 2) {
            itemArray.push(
                <View style={{ flexDirection: 'row'}}>
                    {this._renderScroolItemChild(skillArray[length - 2],length-2)}
                    {this._renderScroolItemChild(skillArray[length - 1],length-1)}
                </View>
            )
        }
        if (length % 4 === 3) {
            itemArray.push(
                <View style={{ flexDirection: 'row'}}>
                    {this._renderScroolItemChild(skillArray[length - 3],length-3)}
                    {this._renderScroolItemChild(skillArray[length - 2],length-2)}
                    {this._renderScroolItemChild(skillArray[length - 1],length-1)}
                </View>
            )
        }
        return itemArray;
    }

    private _titleImageView = (): React.ReactChild => (
        <View
            style={{
                marginTop: 24,
                flexDirection: 'row',
                alignItems: 'center',
                justifyContent: 'center'
            }}
        >
            <Image
                source={{uri: 'file://' + homeStore.getTitleBarContent()}}
                style={{ width: 285.7, height: 57.1 ,overflow:'hidden'}}
            />
        </View>
    );

    private _titleTextView = (): React.ReactChild => (
        <View
            style={{
                marginTop: 26,
                marginLeft:29,
                // marginBottom:11,
                flexDirection: 'row',
                alignItems: 'center',
                justifyContent: 'flex-start'
            }}
        >
            <Image
                source={require('../../../../img/home/home_mic_img.png')}
                style={{ width: 13, height: 19 }}
            />
            <Text
                style={{
                    fontFamily: 'PingFangSC-Regular',
                    fontSize: 17,
                    lineHeight: 30,
                    color: 'white',
                    marginLeft: 10
                }}
            >
                {homeStore.getTitleBarContent()}
            </Text>
        </View>
    );

    private _renderScroolItemChild = (item: any,index: number): React.ReactChild => {
        console.log("_renderScroolItemChild",JSON.stringify(item));
        let queryText = this._getText(item.tip);
        return (
            <View
            >
                <CardItemView
                    item = {item}
                    index = {index}
                    clickAction={()=>{
                        this.skillItemClick(item, queryText);
                    }}
                >
                    <ImageBackground
                        source={
                            item.icon !== ''
                                ? { uri: 'file://' + item.icon }
                                : this._getDefaultBackImg()
                        }
                        style={{ width: 119, height: 83, margin: 2}}
                        imageStyle={{ borderRadius: 2}}
                    >
                        <Text
                            style={{
                                fontFamily: 'PingFangSC-Medium',
                                fontSize: 11,
                                lineHeight: 13,
                                color: 'white',
                                marginLeft: 11,
                                marginTop: 11
                            }}
                        >
                            {item.title}
                        </Text>
                        <Text
                            style={{
                                fontFamily: 'PingFangSC-Regular',
                                fontSize: 10,
                                lineHeight: 17.1,
                                color: 'rgba(255,255,255,0.6)',
                                marginLeft: 11,
                                marginTop: 2
                            }}
                        >
                            {'“' + queryText + '”'}
                        </Text>
                    </ImageBackground>
                </CardItemView>
            </View>
        );
    };

    private _getText(tip: any): string {
        if (this.homeAction) {
            return this.homeAction.fixQueryLocationText(tip);
        }
        return tip;
    }

    private _getDefaultBackImg = (): string => {
        return this.skillImageMap[0];
    };

    private skillItemClick = (skill: any, skillTip: any): void =>{
        console.log('HomeView CardView ItemClick', JSON.stringify(skill), skillTip);
        if (this.homeAction && skill){
            this.homeAction.clickSkillItem(skill, skillTip);
        }
    }
}
