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
import { Animated, StyleProp, TouchableOpacity, ViewStyle, StyleSheet, View } from 'react-native';
import * as Animatable from 'react-native-animatable';
import preventDoublePress from '../utils/PreventDoublePress';

const styles = StyleSheet.create({
    container: {
        flex:1,
    }
});

export interface ScalableProps {
    clickAction: () => void;
    activeOpacity: number;
    viewStyle?: StyleProp<ViewStyle>;
    doubleResponseTime: number;
}

export default class ScalableView2 extends Component<ScalableProps>{

    private pressInAnimation: any;
    private pressOutAnimation: any;
    private animateView: Animatable.View;
    public handleViewRef = (ref: any): void => this.animateView = ref;

    public state = {
        scaleValue : new Animated.Value(1)
    };

    public constructor(props: ScalableProps) {
        super(props);
    }

    public componentDidMount(): void {

    }

    public componentWillUnmount(): void {
        this.pressInAnimation &&this.pressInAnimation.stop();
        this.pressOutAnimation && this.pressOutAnimation.stop();
    }

    private startPressInAnimation = (): void => {
        this.pressInAnimation = Animated.timing(this.state.scaleValue, {
            toValue: 0.9,
            duration : 100,
            useNativeDriver: true
        });
        this.pressInAnimation && this.pressInAnimation.start();
    };

    private startPressOutAnimation = (): void => {
        this.pressOutAnimation = Animated.timing(this.state.scaleValue, {
            toValue: 1,
            duration: 100,
            useNativeDriver: true
        });
        this.pressOutAnimation && this.pressOutAnimation.start();
    };

    private bounce = (): void => {
        this.animateView.bounceIn(800);
    };

    public render(): React.ReactChild | null {
        return (
            <TouchableOpacity
                style={this.props.viewStyle}
                onPressIn={() => {
                    //this.startPressInAnimation();
                }}
                onPress={() =>{
                    preventDoublePress.responseTime = this.props.doubleResponseTime ? this.props.doubleResponseTime : 1000;
                    preventDoublePress.onPress(()=>{
                        this.bounce();
                        this.props.clickAction();
                    });
                }}
                onPressOut={()=> {
                    //this.startPressOutAnimation();
                }}
                activeOpacity={this.props.activeOpacity ? this.props.activeOpacity : 0.5}
            >
                <Animatable.View
                    ref={this.handleViewRef}
                    useNativeDriver={true}
                >
                    {this.props.children}
                </Animatable.View>
            </TouchableOpacity>

        );
    }

}
