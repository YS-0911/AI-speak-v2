// ============================================
// Interfaces and Types
// ============================================

interface SelectionState {
    language: 'ko' | 'en' | null;
    length: 'short' | 'long' | null;
    category: string | null;
}

interface SentenceData {
    [key: string]: {
        short: string[];
        long: string[];
    };
}

interface Viseme {
    id: string;
    phonemes: string[];
    lipHeight: number;
    lipWidth: number;
    description: string;
}

interface LipFeatures {
    lipHeight: number;
    lipWidth: number;
    upperLipThickness: number;
    lowerLipThickness: number;
    mouthOpenness: number;
    timestamp: number;
}

interface VisemeClassification {
    viseme: Viseme;
    confidence: number;
    features: LipFeatures;
}

// interface Phoneme {
//     symbol: string;
//     duration: number;
//     timestamp: number;
// }

// Phoneme 인터페이스 업데이트
interface Phoneme {
    symbol: string;
    duration: number;
    timestamp: number;
    originalChar?: string; // 🔥 추가: 원본 글자 저장
}

interface LipSyncAnalysisResult {
    finalScore: number;
    lipSyncScore: number;
    speechScore: number;
    detailedAnalysis: DetailedAnalysis;
    lipDataCount: number;
    expectedVisemeCount: number;
}

interface DetailedAnalysis {
    errors: VisemeError[];
    timeline: TimelineEvent[];
    totalPhonemes: number;
    correctVisemes: number;
    avgConfidence: number;
}

interface VisemeError {
    position: number;
    phoneme: string;
    expectedViseme: string;
    actualViseme: string;
    errorType: string;
    severity: 'low' | 'medium' | 'high';
}

interface TimelineEvent {
    timestamp: number;
    expectedViseme: string;
    actualViseme: string;
    confidence: number;
    isCorrect: boolean;
}

interface AlignmentPoint {
    expectedIndex: number;
    actualIndex: number;
    distance: number;
}

// ============================================
// Viseme Analyzer Class
// ============================================

class VisemeAnalyzer {
    private readonly koreanVisemes: Viseme[] = [
        {
            id: 'V_SILENT',
            phonemes: [''],
            lipHeight: 0.0,
            lipWidth: 0.0,
            description: '입 다문 상태'
        },
        {
            id: 'V_AA',
            phonemes: ['ㅏ', 'ㅐ', 'ㅑ', 'ㅒ'],
            lipHeight: 0.7,
            lipWidth: 0.5,
            description: '입을 크게 벌린 상태'
        },
        {
            id: 'V_EE',
            phonemes: ['ㅣ', 'ㅔ', 'ㅖ'],
            lipHeight: 0.3,
            lipWidth: 0.8,
            description: '입을 옆으로 벌린 상태'
        },
        {
            id: 'V_OO',
            phonemes: ['ㅜ', 'ㅗ', 'ㅠ', 'ㅛ'],
            lipHeight: 0.4,
            lipWidth: 0.3,
            description: '입술을 오므린 상태'
        },
        {
            id: 'V_UH',
            phonemes: ['ㅓ', 'ㅕ', 'ㅡ'],
            lipHeight: 0.4,
            lipWidth: 0.5,
            description: '입을 중간 정도 벌린 상태'
        },
        {
            id: 'V_MM',
            phonemes: ['ㅁ', 'ㅂ', 'ㅍ'],
            lipHeight: 0.0,
            lipWidth: 0.4,
            description: '입술을 다문 상태'
        },
        {
            id: 'V_SS',
            phonemes: ['ㅅ', 'ㅆ', 'ㅈ', 'ㅉ', 'ㅊ'],
            lipHeight: 0.2,
            lipWidth: 0.6,
            description: '치아를 드러낸 상태'
        },
        {
            id: 'V_NN',
            phonemes: ['ㄴ', 'ㅇ'],
            lipHeight: 0.3,
            lipWidth: 0.5,
            description: '입을 약간 벌린 상태'
        },
        {
            id: 'V_RR',
            phonemes: ['ㄹ'],
            lipHeight: 0.3,
            lipWidth: 0.5,
            description: '혀를 말아올린 상태'
        },
        {
            id: 'V_KK',
            phonemes: ['ㄱ', 'ㄲ', 'ㅋ'],
            lipHeight: 0.3,
            lipWidth: 0.5,
            description: '목구멍 소리'
        },
        {
            id: 'V_TT',
            phonemes: ['ㄷ', 'ㄸ', 'ㅌ'],
            lipHeight: 0.3,
            lipWidth: 0.4,
            description: '혀를 윗니에 댄 상태'
        },
        {
            id: 'V_HH',
            phonemes: ['ㅎ'],
            lipHeight: 0.4,
            lipWidth: 0.5,
            description: '입을 벌리고 숨을 내쉬는 상태'
        }
    ];

    private readonly englishVisemes: Viseme[] = [
        {
            id: 'V_SILENT',
            phonemes: [''],
            lipHeight: 0.0,
            lipWidth: 0.0,
            description: 'Closed mouth'
        },
        {
            id: 'V_AA',
            phonemes: ['AA', 'AE', 'AH', 'AO'],
            lipHeight: 0.7,
            lipWidth: 0.5,
            description: 'Wide open mouth'
        },
        {
            id: 'V_EE',
            phonemes: ['IY', 'IH', 'EY', 'EH'],
            lipHeight: 0.3,
            lipWidth: 0.8,
            description: 'Spread lips'
        },
        {
            id: 'V_OO',
            phonemes: ['UW', 'UH', 'OW'],
            lipHeight: 0.4,
            lipWidth: 0.3,
            description: 'Rounded lips'
        },
        {
            id: 'V_MM',
            phonemes: ['M', 'B', 'P'],
            lipHeight: 0.0,
            lipWidth: 0.4,
            description: 'Lips together'
        },
        {
            id: 'V_FF',
            phonemes: ['F', 'V'],
            lipHeight: 0.2,
            lipWidth: 0.5,
            description: 'Lower lip to upper teeth'
        },
        {
            id: 'V_TH',
            phonemes: ['TH', 'DH'],
            lipHeight: 0.3,
            lipWidth: 0.4,
            description: 'Tongue between teeth'
        },
        {
            id: 'V_SS',
            phonemes: ['S', 'Z', 'SH', 'ZH'],
            lipHeight: 0.2,
            lipWidth: 0.6,
            description: 'Teeth showing'
        },
        {
            id: 'V_NN',
            phonemes: ['N', 'NG'],
            lipHeight: 0.3,
            lipWidth: 0.5,
            description: 'Mouth slightly open'
        },
        {
            id: 'V_RR',
            phonemes: ['R', 'L'],
            lipHeight: 0.3,
            lipWidth: 0.5,
            description: 'Tongue curled up'
        },
        {
            id: 'V_KK',
            phonemes: ['K', 'G'],
            lipHeight: 0.3,
            lipWidth: 0.5,
            description: 'Back of tongue raised'
        },
        {
            id: 'V_TT',
            phonemes: ['T', 'D'],
            lipHeight: 0.3,
            lipWidth: 0.4,
            description: 'Tongue to upper teeth'
        }
    ];

    public extractLipFeatures(landmarks: any[]): LipFeatures {
        const upperLipTop = landmarks[13];
        const upperLipBottom = landmarks[14];
        const lowerLipTop = landmarks[78];
        const lowerLipBottom = landmarks[308];
        const lipLeft = landmarks[61];
        const lipRight = landmarks[291];

        const lipHeight = this.calculateDistance(upperLipTop, lowerLipBottom);
        const lipWidth = this.calculateDistance(lipLeft, lipRight);
        const upperLipThickness = this.calculateDistance(upperLipTop, upperLipBottom);
        const lowerLipThickness = this.calculateDistance(lowerLipTop, lowerLipBottom);
        const mouthOpenness = this.calculateDistance(upperLipBottom, lowerLipTop);

        const normalizedHeight = Math.min(lipHeight / 0.1, 1.0);
        const normalizedWidth = Math.min(lipWidth / 0.15, 1.0);
        const normalizedOpenness = Math.min(mouthOpenness / 0.08, 1.0);

        return {
            lipHeight: normalizedHeight,
            lipWidth: normalizedWidth,
            upperLipThickness,
            lowerLipThickness,
            mouthOpenness: normalizedOpenness,
            timestamp: Date.now()
        };
    }

    private calculateDistance(point1: any, point2: any): number {
        const dx = point1.x - point2.x;
        const dy = point1.y - point2.y;
        const dz = (point1.z || 0) - (point2.z || 0);
        return Math.sqrt(dx * dx + dy * dy + dz * dz);
    }

    public classifyViseme(features: LipFeatures, language: 'ko' | 'en'): VisemeClassification {
        const visemeDB = language === 'ko' ? this.koreanVisemes : this.englishVisemes;

        let bestMatch: Viseme | null = null;
        let bestScore = -Infinity;

        for (const viseme of visemeDB) {
            const heightDiff = Math.abs(features.lipHeight - viseme.lipHeight);
            const widthDiff = Math.abs(features.lipWidth - viseme.lipWidth);
            const score = 1.0 - (heightDiff * 0.6 + widthDiff * 0.4);

            if (score > bestScore) {
                bestScore = score;
                bestMatch = viseme;
            }
        }

        return {
            viseme: bestMatch!,
            confidence: bestScore,
            features
        };
    }

    public getVisemeDatabase(language: 'ko' | 'en'): Viseme[] {
        return language === 'ko' ? this.koreanVisemes : this.englishVisemes;
    }
}

// ============================================
// Phoneme-Viseme Mapper Class
// ============================================

// class PhonemeVisemeMapper {
//     private visemeAnalyzer: VisemeAnalyzer;

//     constructor(visemeAnalyzer: VisemeAnalyzer) {
//         this.visemeAnalyzer = visemeAnalyzer;
//     }

//     public textToPhonemes(text: string, language: 'ko' | 'en'): Phoneme[] {
//         if (language === 'ko') {
//             return this.koreanTextToPhonemes(text);
//         } else {
//             return this.englishTextToPhonemes(text);
//         }
//     }

//     private koreanTextToPhonemes(text: string): Phoneme[] {
//         const phonemes: Phoneme[] = [];
//         const HANGUL_BASE = 0xAC00;
//         const CHOSUNG = ['ㄱ','ㄲ','ㄴ','ㄷ','ㄸ','ㄹ','ㅁ','ㅂ','ㅃ','ㅅ','ㅆ','ㅇ','ㅈ','ㅉ','ㅊ','ㅋ','ㅌ','ㅍ','ㅎ'];
//         const JUNGSUNG = ['ㅏ','ㅐ','ㅑ','ㅒ','ㅓ','ㅔ','ㅕ','ㅖ','ㅗ','ㅘ','ㅙ','ㅚ','ㅛ','ㅜ','ㅝ','ㅞ','ㅟ','ㅠ','ㅡ','ㅢ','ㅣ'];
//         const JONGSUNG = ['','ㄱ','ㄲ','ㄳ','ㄴ','ㄵ','ㄶ','ㄷ','ㄹ','ㄺ','ㄻ','ㄼ','ㄽ','ㄾ','ㄿ','ㅀ','ㅁ','ㅂ','ㅄ','ㅅ','ㅆ','ㅇ','ㅈ','ㅊ','ㅋ','ㅌ','ㅍ','ㅎ'];

//         for (const char of text) {
//             const code = char.charCodeAt(0);
            
//             if (code >= HANGUL_BASE && code <= HANGUL_BASE + 11171) {
//                 const hangulCode = code - HANGUL_BASE;
//                 const chosungIndex = Math.floor(hangulCode / 588);
//                 const jungsungIndex = Math.floor((hangulCode % 588) / 28);
//                 const jongsungIndex = hangulCode % 28;

//                 phonemes.push({
//                     symbol: CHOSUNG[chosungIndex],
//                     duration: 100,
//                     timestamp: phonemes.length * 100
//                 });

//                 phonemes.push({
//                     symbol: JUNGSUNG[jungsungIndex],
//                     duration: 150,
//                     timestamp: phonemes.length * 100
//                 });

//                 if (jongsungIndex > 0) {
//                     phonemes.push({
//                         symbol: JONGSUNG[jongsungIndex],
//                         duration: 100,
//                         timestamp: phonemes.length * 100
//                     });
//                 }
//             } else if (char === ' ') {
//                 phonemes.push({
//                     symbol: '',
//                     duration: 200,
//                     timestamp: phonemes.length * 100
//                 });
//             }
//         }

//         return phonemes;
//     }

//     private englishTextToPhonemes(text: string): Phoneme[] {
//         const phonemes: Phoneme[] = [];
//         const words = text.toLowerCase().replace(/[^a-z\s]/g, '').split(/\s+/);

//         for (const word of words) {
//             const chars = word.split('');
//             for (const char of chars) {
//                 phonemes.push({
//                     symbol: char.toUpperCase(),
//                     duration: 100,
//                     timestamp: phonemes.length * 100
//                 });
//             }

//             phonemes.push({
//                 symbol: '',
//                 duration: 200,
//                 timestamp: phonemes.length * 100
//             });
//         }

//         return phonemes;
//     }

//     public phonemeToExpectedViseme(phoneme: Phoneme, language: 'ko' | 'en'): Viseme {
//         const visemeDB = this.visemeAnalyzer.getVisemeDatabase(language);

//         for (const viseme of visemeDB) {
//             if (viseme.phonemes.includes(phoneme.symbol)) {
//                 return viseme;
//             }
//         }

//         return visemeDB[0];
//     }
// }

// ============================================
// Phoneme-Viseme Mapper Class (수정판)
// ============================================

class PhonemeVisemeMapper {
    private visemeAnalyzer: VisemeAnalyzer;

    constructor(visemeAnalyzer: VisemeAnalyzer) {
        this.visemeAnalyzer = visemeAnalyzer;
    }

    public textToPhonemes(text: string, language: 'ko' | 'en'): Phoneme[] {
        if (language === 'ko') {
            return this.koreanTextToPhonemes(text);
        } else {
            return this.englishTextToPhonemes(text);
        }
    }

    private koreanTextToPhonemes(text: string): Phoneme[] {
        const phonemes: Phoneme[] = [];
        const HANGUL_BASE = 0xAC00;
        const HANGUL_END = 0xD7A3;
        
        const CHOSUNG = ['ㄱ','ㄲ','ㄴ','ㄷ','ㄸ','ㄹ','ㅁ','ㅂ','ㅃ','ㅅ','ㅆ','ㅇ','ㅈ','ㅉ','ㅊ','ㅋ','ㅌ','ㅍ','ㅎ'];
        const JUNGSUNG = ['ㅏ','ㅐ','ㅑ','ㅒ','ㅓ','ㅔ','ㅕ','ㅖ','ㅗ','ㅘ','ㅙ','ㅚ','ㅛ','ㅜ','ㅝ','ㅞ','ㅟ','ㅠ','ㅡ','ㅢ','ㅣ'];
        const JONGSUNG = ['','ㄱ','ㄲ','ㄳ','ㄴ','ㄵ','ㄶ','ㄷ','ㄹ','ㄺ','ㄻ','ㄼ','ㄽ','ㄾ','ㄿ','ㅀ','ㅁ','ㅂ','ㅄ','ㅅ','ㅆ','ㅇ','ㅈ','ㅊ','ㅋ','ㅌ','ㅍ','ㅎ'];

        for (let i = 0; i < text.length; i++) {
            const char = text[i];
            const code = char.charCodeAt(0);
            
            // 한글 음절인 경우
            if (code >= HANGUL_BASE && code <= HANGUL_END) {
                const hangulCode = code - HANGUL_BASE;
                const chosungIndex = Math.floor(hangulCode / 588);
                const jungsungIndex = Math.floor((hangulCode % 588) / 28);
                const jongsungIndex = hangulCode % 28;

                const syllable = char; // 원본 글자 저장

                // 초성
                phonemes.push({
                    symbol: CHOSUNG[chosungIndex],
                    duration: 100,
                    timestamp: phonemes.length * 100,
                    originalChar: syllable
                });

                // 중성
                phonemes.push({
                    symbol: JUNGSUNG[jungsungIndex],
                    duration: 150,
                    timestamp: phonemes.length * 100,
                    originalChar: syllable
                });

                // 종성 (있을 경우)
                if (jongsungIndex > 0) {
                    phonemes.push({
                        symbol: JONGSUNG[jongsungIndex],
                        duration: 100,
                        timestamp: phonemes.length * 100,
                        originalChar: syllable
                    });
                }
            } 
            // 공백이 아닌 경우 (특수문자, 숫자 등)
            else if (char !== ' ' && char.trim() !== '') {
                phonemes.push({
                    symbol: char,
                    duration: 100,
                    timestamp: phonemes.length * 100,
                    originalChar: char
                });
            }
            // 공백은 무시 (음소로 추가하지 않음)
        }

        return phonemes;
    }

    private englishTextToPhonemes(text: string): Phoneme[] {
        const phonemes: Phoneme[] = [];
        // 특수문자 제거하고 소문자로 변환
        const cleanText = text.toLowerCase().replace(/[^a-z\s]/g, '');
        const words = cleanText.split(/\s+/).filter(word => word.length > 0);

        for (const word of words) {
            for (const char of word) {
                phonemes.push({
                    symbol: char.toUpperCase(),
                    duration: 100,
                    timestamp: phonemes.length * 100,
                    originalChar: char
                });
            }
        }

        return phonemes;
    }

    public phonemeToExpectedViseme(phoneme: Phoneme, language: 'ko' | 'en'): Viseme {
        const visemeDB = this.visemeAnalyzer.getVisemeDatabase(language);

        for (const viseme of visemeDB) {
            if (viseme.phonemes.includes(phoneme.symbol)) {
                return viseme;
            }
        }

        return visemeDB[0];
    }
}



// ============================================
// LipSync Analyzer Class
// ============================================

class LipSyncAnalyzer {
    private visemeAnalyzer: VisemeAnalyzer;
    private phonemeMapper: PhonemeVisemeMapper;
    private lipDataBuffer: VisemeClassification[] = [];
    private recordingStartTime: number = 0;

    constructor() {
        this.visemeAnalyzer = new VisemeAnalyzer();
        this.phonemeMapper = new PhonemeVisemeMapper(this.visemeAnalyzer);
    }

    public startRecording(): void {
        this.lipDataBuffer = [];
        this.recordingStartTime = Date.now();
    }

    public captureLipData(landmarks: any[], language: 'ko' | 'en'): void {
        const features = this.visemeAnalyzer.extractLipFeatures(landmarks);
        const classification = this.visemeAnalyzer.classifyViseme(features, language);
        this.lipDataBuffer.push(classification);
    }

    public async analyzeLipSync(
        targetText: string,
        recognizedText: string,
        language: 'ko' | 'en'
    ): Promise<LipSyncAnalysisResult> {
        const expectedPhonemes = this.phonemeMapper.textToPhonemes(targetText, language);
        const expectedVisemes = expectedPhonemes.map(phoneme => 
            this.phonemeMapper.phonemeToExpectedViseme(phoneme, language)
        );

        const lipSyncScore = this.calculateLipSyncScore(expectedVisemes, this.lipDataBuffer);
        const speechScore = this.calculateSpeechAccuracy(targetText, recognizedText);
        const finalScore = Math.round(lipSyncScore * 0.4 + speechScore * 0.6);

        const detailedAnalysis = this.generateDetailedAnalysis(
            expectedVisemes,
            this.lipDataBuffer,
            expectedPhonemes
        );

        return {
            finalScore,
            lipSyncScore,
            speechScore,
            detailedAnalysis,
            lipDataCount: this.lipDataBuffer.length,
            expectedVisemeCount: expectedVisemes.length
        };
    }

    private calculateLipSyncScore(
        expectedVisemes: Viseme[],
        actualVisemes: VisemeClassification[]
    ): number {
        if (actualVisemes.length === 0) return 0;

        const dtw = this.dynamicTimeWarping(expectedVisemes, actualVisemes);
        const maxDistance = expectedVisemes.length * 2.0;
        const score = Math.max(0, 100 - (dtw / maxDistance) * 100);

        return score;
    }

    private dynamicTimeWarping(
        expected: Viseme[],
        actual: VisemeClassification[]
    ): number {
        const n = expected.length;
        const m = actual.length;

        const dtw: number[][] = Array(n + 1).fill(null).map(() => 
            Array(m + 1).fill(Infinity)
        );
        dtw[0][0] = 0;

        for (let i = 1; i <= n; i++) {
            for (let j = 1; j <= m; j++) {
                const cost = this.visemeDistance(expected[i - 1], actual[j - 1].viseme);
                dtw[i][j] = cost + Math.min(
                    dtw[i - 1][j],
                    dtw[i][j - 1],
                    dtw[i - 1][j - 1]
                );
            }
        }

        return dtw[n][m];
    }

    private visemeDistance(v1: Viseme, v2: Viseme): number {
        if (v1.id === v2.id) return 0;

        const heightDiff = Math.abs(v1.lipHeight - v2.lipHeight);
        const widthDiff = Math.abs(v1.lipWidth - v2.lipWidth);

        return heightDiff * 0.6 + widthDiff * 0.4;
    }

    private calculateSpeechAccuracy(original: string, recognized: string): number {
        if (!recognized) return 0;

        const originalWords = original.replace(/[^\w\s가-힣]/g, '').toLowerCase().split(/\s+/);
        const recognizedWords = recognized.replace(/[^\w\s가-힣]/g, '').toLowerCase().split(/\s+/);

        let matches = 0;
        const maxLength = Math.max(originalWords.length, recognizedWords.length);

        for (let i = 0; i < Math.min(originalWords.length, recognizedWords.length); i++) {
            if (originalWords[i] === recognizedWords[i]) {
                matches++;
            } else {
                const similarity = this.stringSimilarity(originalWords[i], recognizedWords[i]);
                if (similarity > 0.7) {
                    matches += similarity;
                }
            }
        }

        return Math.round((matches / maxLength) * 100);
    }

    private stringSimilarity(s1: string, s2: string): number {
        const longer = s1.length > s2.length ? s1 : s2;
        const shorter = s1.length > s2.length ? s2 : s1;
        
        if (longer.length === 0) return 1.0;
        
        const editDistance = this.levenshteinDistance(longer, shorter);
        return (longer.length - editDistance) / longer.length;
    }

    private levenshteinDistance(s1: string, s2: string): number {
        const costs: number[] = [];
        for (let i = 0; i <= s1.length; i++) {
            let lastValue = i;
            for (let j = 0; j <= s2.length; j++) {
                if (i === 0) {
                    costs[j] = j;
                } else if (j > 0) {
                    let newValue = costs[j - 1];
                    if (s1.charAt(i - 1) !== s2.charAt(j - 1)) {
                        newValue = Math.min(Math.min(newValue, lastValue), costs[j]) + 1;
                    }
                    costs[j - 1] = lastValue;
                    lastValue = newValue;
                }
            }
            if (i > 0) costs[s2.length] = lastValue;
        }
        return costs[s2.length];
    }

    // private generateDetailedAnalysis(
    //     expectedVisemes: Viseme[],
    //     actualVisemes: VisemeClassification[],
    //     phonemes: Phoneme[]
    // ): DetailedAnalysis {
    //     const errors: VisemeError[] = [];
    //     const timeline: TimelineEvent[] = [];

    //     const alignment = this.getOptimalAlignment(expectedVisemes, actualVisemes);

    //     for (let i = 0; i < alignment.length; i++) {
    //         const { expectedIndex, actualIndex, distance } = alignment[i];
            
    //         if (expectedIndex >= 0 && actualIndex >= 0) {
    //             const expected = expectedVisemes[expectedIndex];
    //             const actual = actualVisemes[actualIndex];

    //             timeline.push({
    //                 timestamp: actual.features.timestamp,
    //                 expectedViseme: expected.id,
    //                 actualViseme: actual.viseme.id,
    //                 confidence: actual.confidence,
    //                 isCorrect: distance < 0.3
    //             });

    //             if (distance > 0.5) {
    //                 errors.push({
    //                     position: expectedIndex,
    //                     phoneme: phonemes[expectedIndex]?.symbol || '',
    //                     expectedViseme: expected.id,
    //                     actualViseme: actual.viseme.id,
    //                     errorType: this.classifyError(expected, actual.viseme),
    //                     severity: distance > 0.8 ? 'high' : 'medium'
    //                 });
    //             }
    //         }
    //     }

    //     return {
    //         errors,
    //         timeline,
    //         totalPhonemes: phonemes.length,
    //         correctVisemes: timeline.filter(t => t.isCorrect).length,
    //         avgConfidence: actualVisemes.reduce((sum, v) => sum + v.confidence, 0) / actualVisemes.length
    //     };
    // }

        private generateDetailedAnalysis(
        expectedVisemes: Viseme[],
        actualVisemes: VisemeClassification[],
        phonemes: Phoneme[]
    ): DetailedAnalysis {
        const errors: VisemeError[] = [];
        const timeline: TimelineEvent[] = [];

        const alignment = this.getOptimalAlignment(expectedVisemes, actualVisemes);

        for (let i = 0; i < alignment.length; i++) {
            const { expectedIndex, actualIndex, distance } = alignment[i];
            
            if (expectedIndex >= 0 && actualIndex >= 0 && 
                expectedIndex < expectedVisemes.length && 
                actualIndex < actualVisemes.length) {
                
                const expected = expectedVisemes[expectedIndex];
                const actual = actualVisemes[actualIndex];

                timeline.push({
                    timestamp: actual.features.timestamp,
                    expectedViseme: expected.id,
                    actualViseme: actual.viseme.id,
                    confidence: actual.confidence,
                    isCorrect: distance < 0.3
                });

                // 🔥 에러 감지 개선
                if (distance > 0.5 && expectedIndex < phonemes.length) {
                    const phoneme = phonemes[expectedIndex];
                    
                    // 표시할 텍스트 결정
                    let displayText = phoneme.symbol;
                    if (phoneme.originalChar && phoneme.originalChar !== phoneme.symbol) {
                        displayText = `${phoneme.originalChar}(${phoneme.symbol})`;
                    }

                    errors.push({
                        position: expectedIndex,
                        phoneme: displayText, // 🔥 원본 글자 포함
                        expectedViseme: expected.id,
                        actualViseme: actual.viseme.id,
                        errorType: this.classifyError(expected, actual.viseme),
                        severity: distance > 0.8 ? 'high' : 'medium'
                    });
                }
            }
        }

        return {
            errors,
            timeline,
            totalPhonemes: phonemes.length,
            correctVisemes: timeline.filter(t => t.isCorrect).length,
            avgConfidence: actualVisemes.length > 0 
                ? actualVisemes.reduce((sum, v) => sum + v.confidence, 0) / actualVisemes.length 
                : 0
        };
    }


    private getOptimalAlignment(
        expected: Viseme[],
        actual: VisemeClassification[]
    ): AlignmentPoint[] {
        const n = expected.length;
        const m = actual.length;

        const dtw: number[][] = Array(n + 1).fill(null).map(() => Array(m + 1).fill(Infinity));
        const path: string[][] = Array(n + 1).fill(null).map(() => Array(m + 1).fill(''));
        
        dtw[0][0] = 0;

        for (let i = 1; i <= n; i++) {
            for (let j = 1; j <= m; j++) {
                const cost = this.visemeDistance(expected[i - 1], actual[j - 1].viseme);
                
                const candidates = [
                    { value: dtw[i - 1][j], direction: 'up' },
                    { value: dtw[i][j - 1], direction: 'left' },
                    { value: dtw[i - 1][j - 1], direction: 'diag' }
                ];

                const min = candidates.reduce((prev, curr) => 
                    curr.value < prev.value ? curr : prev
                );

                dtw[i][j] = cost + min.value;
                path[i][j] = min.direction;
            }
        }

        const alignment: AlignmentPoint[] = [];
        let i = n, j = m;

        while (i > 0 || j > 0) {
            if (i > 0 && j > 0) {
                alignment.unshift({
                    expectedIndex: i - 1,
                    actualIndex: j - 1,
                    distance: this.visemeDistance(expected[i - 1], actual[j - 1].viseme)
                });
            }

            const direction = path[i][j];
            if (direction === 'diag') {
                i--; j--;
            } else if (direction === 'up') {
                i--;
            } else {
                j--;
            }
        }

        return alignment;
    }

    private classifyError(expected: Viseme, actual: Viseme): string {
        const heightDiff = Math.abs(expected.lipHeight - actual.lipHeight);
        const widthDiff = Math.abs(expected.lipWidth - actual.lipWidth);

        if (heightDiff > 0.4) {
            return expected.lipHeight > actual.lipHeight 
                ? '입을 더 크게 벌려야 합니다' 
                : '입을 덜 벌려야 합니다';
        }

        if (widthDiff > 0.4) {
            return expected.lipWidth > actual.lipWidth 
                ? '입을 더 옆으로 벌려야 합니다' 
                : '입술을 더 오므려야 합니다';
        }

        return '입 모양이 정확하지 않습니다';
    }
}

// ============================================
// Main App State Class
// ============================================

class AppState {
    private selection: SelectionState = {
        language: null,
        length: null,
        category: null
    };

    private currentSentence: string = '';
    private mediaRecorder: MediaRecorder | null = null;
    private videoStream: MediaStream | null = null;
    private faceMesh: any = null;
    private recognition: any = null;
    private recordedChunks: Blob[] = [];
    private lipSyncAnalyzer: LipSyncAnalyzer;
    private isRecording: boolean = false;

    private sentences: { ko: SentenceData; en: SentenceData } = {
        ko: {
            quote: {
                short: ['행복은 습관이다. 그것을 몸에 지녀라.', '꿈을 지녀라. 그러면 어려운 현실을 이길 수 있다.'],
                long: ['인생은 자전거를 타는 것과 같다. 균형을 유지하려면 계속 움직여야 한다.', '성공은 최종적인 것이 아니며 실패는 치명적인 것이 아니다. 중요한 것은 계속할 수 있는 용기다.']
            },
            book: {
                short: ['모든 것은 연습이다.', '책은 시간을 넘어 대화할 수 있게 해준다.'],
                long: ['우리가 사랑하는 것들은 우리가 누구인지를 말해준다. 우리의 선택이 우리를 정의한다.', '인간은 자신이 생각하는 것보다 훨씬 더 많은 것을 견딜 수 있다.']
            },
            movie: {
                short: ['인생은 초콜릿 상자와 같아.', '포기하지 마. 기적은 일어나.'],
                long: ['과거는 아프지만 내 생각엔 과거에서 도망칠 수도 있고 과거에서 배울 수도 있어.', '두려움은 항상 존재한다. 하지만 용기는 두려움을 극복하는 것이다.']
            },
            music: {
                short: ['음악은 영혼의 언어다.', '노래는 마음을 치유한다.'],
                long: ['우리가 함께 부르는 노래는 우리를 하나로 만들고 희망을 주는 힘이 있다.', '멜로디는 말보다 더 깊은 감정을 전달할 수 있는 마법 같은 힘을 가지고 있다.']
            },
            news: {
                short: ['오늘의 뉴스를 전해드립니다.', '경제가 회복세를 보이고 있습니다.'],
                long: ['정부는 오늘 새로운 정책을 발표하며 국민들의 삶의 질 향상을 위해 노력하겠다고 밝혔습니다.', '기술 발전으로 인해 우리의 일상생활이 빠르게 변화하고 있으며 새로운 기회들이 창출되고 있습니다.']
            },
            sns: {
                short: ['오늘 하루도 화이팅!', '좋아요와 구독 부탁드려요.'],
                long: ['여러분의 응원과 관심이 저에게 큰 힘이 됩니다. 앞으로도 좋은 콘텐츠로 보답하겠습니다.', '일상의 소소한 행복을 여러분과 함께 나누고 싶어요. 댓글로 여러분의 이야기도 들려주세요.']
            },
            philosophy: {
                short: ['나는 생각한다, 고로 존재한다.', '삶의 의미를 찾아가는 여정.'],
                long: ['진정한 지혜는 자신이 무지하다는 것을 아는 데서 시작된다. 겸손함이 배움의 시작이다.', '우리는 모두 불완전한 존재이지만 그 불완전함 속에서 완전함을 향해 나아가는 것이 인간의 본질이다.']
            },
            daily: {
                short: ['오늘 날씨가 참 좋네요.', '맛있는 저녁 식사 했어요.'],
                long: ['아침에 일어나서 창밖을 보니 햇살이 너무 좋아서 기분이 상쾌해졌어요. 오늘 하루도 행복하게 보내세요.', '친구들과 오랜만에 만나서 맛있는 음식을 먹으며 즐거운 시간을 보냈어요. 이런 순간들이 정말 소중해요.']
            }
        },
        en: {
            quote: {
                short: ['Happiness is a habit. Cultivate it.', 'Dream big and dare to fail.'],
                long: ['Life is like riding a bicycle. To keep your balance, you must keep moving forward.', 'Success is not final, failure is not fatal: it is the courage to continue that counts.']
            },
            book: {
                short: ['Practice makes perfect.', 'Books are time machines.'],
                long: ['The things we love tell us who we are. Our choices define us more than our abilities.', 'Humans can endure much more than they think they can. Strength comes from struggle.']
            },
            movie: {
                short: ['Life is like a box of chocolates.', 'Never give up. Miracles happen.'],
                long: ['The past can hurt, but you can either run from it or learn from it. The choice is yours.', 'Fear will always be there, but courage is not the absence of fear. It is acting in spite of it.']
            },
            music: {
                short: ['Music is the language of the soul.', 'Songs heal the heart.'],
                long: ['The songs we sing together have the power to unite us and give us hope for tomorrow.', 'Melodies have a magical power to convey emotions deeper than words ever could.']
            },
            news: {
                short: ['Here is todays news.', 'The economy is recovering.'],
                long: ['The government announced new policies today, pledging to improve the quality of life for citizens.', 'Technological advancements are rapidly changing our daily lives and creating new opportunities.']
            },
            sns: {
                short: ['Have a great day everyone!', 'Please like and subscribe.'],
                long: ['Your support and interest mean the world to me. I will continue to create great content for you.', 'I want to share the small joys of everyday life with you. Please share your stories in the comments.']
            },
            philosophy: {
                short: ['I think, therefore I am.', 'The journey to find meaning.'],
                long: ['True wisdom begins with knowing that you know nothing. Humility is the start of learning.', 'We are all imperfect beings, but striving for perfection within our imperfection is human nature.']
            },
            daily: {
                short: ['The weather is beautiful today.', 'I had a delicious dinner.'],
                long: ['I woke up this morning and looked outside to see beautiful sunshine. It made me feel refreshed. Have a wonderful day.', 'I met friends after a long time and enjoyed delicious food together. These moments are truly precious.']
            }
        }
    };

    constructor() {
        this.lipSyncAnalyzer = new LipSyncAnalyzer();
        this.initializeApp();
    }

    private initializeApp(): void {
        this.setupEventListeners();
        this.initializeSpeechRecognition();
    }

    private setupEventListeners(): void {
        document.getElementById('startBtn')?.addEventListener('click', () => {
            this.showScreen('selectionScreen');
        });

        document.querySelectorAll('[data-language]').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const target = e.currentTarget as HTMLElement;
                this.selectOption('language', target.dataset.language!);
                this.updateSelectionUI('language', target);
            });
        });

        document.querySelectorAll('[data-length]').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const target = e.currentTarget as HTMLElement;
                this.selectOption('length', target.dataset.length!);
                this.updateSelectionUI('length', target);
            });
        });

        document.querySelectorAll('[data-category]').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const target = e.currentTarget as HTMLElement;
                this.selectOption('category', target.dataset.category!);
                this.updateSelectionUI('category', target);
            });
        });

        document.getElementById('generateBtn')?.addEventListener('click', () => {
            this.generateSentence();
        });

        document.getElementById('backBtn')?.addEventListener('click', () => {
            this.cleanup();
            this.showScreen('selectionScreen');
        });

        document.getElementById('recordBtn')?.addEventListener('click', () => {
            this.startRecording();
        });

        document.getElementById('stopBtn')?.addEventListener('click', () => {
            this.stopRecording();
        });

        document.getElementById('fileInput')?.addEventListener('change', (e) => {
            const target = e.target as HTMLInputElement;
            if (target.files && target.files[0]) {
                this.handleFileUpload(target.files[0]);
            }
        });

        document.getElementById('retryBtn')?.addEventListener('click', () => {
            this.retryPractice();
        });
    }

    private selectOption(type: keyof SelectionState, value: string): void {
        (this.selection as any)[type] = value;
        this.checkSelectionComplete();
    }

    private updateSelectionUI(type: string, selectedBtn: HTMLElement): void {
        const group = selectedBtn.closest('.option-group');
        group?.querySelectorAll('.option-btn').forEach(btn => {
            btn.classList.remove('selected');
        });
        selectedBtn.classList.add('selected');
    }

    private checkSelectionComplete(): void {
        const generateBtn = document.getElementById('generateBtn') as HTMLButtonElement;
        const isComplete = this.selection.language && this.selection.length && this.selection.category;
        generateBtn.disabled = !isComplete;
    }

    private showScreen(screenId: string): void {
        document.querySelectorAll('.screen').forEach(screen => {
            screen.classList.remove('active');
        });
        document.getElementById(screenId)?.classList.add('active');
    }

    private async generateSentence(): Promise<void> {
        this.showScreen('loadingScreen');
        
                await new Promise(resolve => setTimeout(resolve, 2000));

        const { language, length, category } = this.selection;
        const sentences = this.sentences[language!][category!][length!];
        this.currentSentence = sentences[Math.floor(Math.random() * sentences.length)];

        document.getElementById('targetSentence')!.textContent = this.currentSentence;
        this.showScreen('practiceScreen');
        
        await this.initializeCamera();
        await this.initializeFaceMesh();
    }

    private async initializeCamera(): Promise<void> {
        try {
            this.videoStream = await navigator.mediaDevices.getUserMedia({
                video: { width: 640, height: 480 },
                audio: true
            });
            
            const videoElement = document.getElementById('videoElement') as HTMLVideoElement;
            videoElement.srcObject = this.videoStream;
        } catch (error) {
            console.error('Camera access error:', error);
            alert('카메라 접근 권한이 필요합니다.');
        }
    }

    private async initializeFaceMesh(): Promise<void> {
        const videoElement = document.getElementById('videoElement') as HTMLVideoElement;
        const canvas = document.getElementById('lipCanvas') as HTMLCanvasElement;
        const ctx = canvas.getContext('2d')!;

        canvas.width = 640;
        canvas.height = 480;

        if (typeof (window as any).FaceMesh !== 'undefined') {
            this.faceMesh = new (window as any).FaceMesh({
                locateFile: (file: string) => {
                    return `https://cdn.jsdelivr.net/npm/@mediapipe/face_mesh/${file}`;
                }
            });

            this.faceMesh.setOptions({
                maxNumFaces: 1,
                refineLandmarks: true,
                minDetectionConfidence: 0.5,
                minTrackingConfidence: 0.5
            });

            this.faceMesh.onResults((results: any) => {
                ctx.clearRect(0, 0, canvas.width, canvas.height);
                
                if (results.multiFaceLandmarks && results.multiFaceLandmarks.length > 0) {
                    const landmarks = results.multiFaceLandmarks[0];
                    this.drawLipLandmarks(ctx, landmarks, canvas.width, canvas.height);
                    this.updateLipIndicator(true);

                    if (this.isRecording) {
                        this.lipSyncAnalyzer.captureLipData(
                            landmarks,
                            this.selection.language!
                        );
                    }
                } else {
                    this.updateLipIndicator(false);
                }
            });

            const camera = new (window as any).Camera(videoElement, {
                onFrame: async () => {
                    await this.faceMesh.send({ image: videoElement });
                },
                width: 640,
                height: 480
            });
            camera.start();
        }
    }

    private drawLipLandmarks(ctx: CanvasRenderingContext2D, landmarks: any[], width: number, height: number): void {
        const upperLip = [61, 185, 40, 39, 37, 0, 267, 269, 270, 409, 291];
        const lowerLip = [146, 91, 181, 84, 17, 314, 405, 321, 375, 291];

        ctx.strokeStyle = '#667eea';
        ctx.lineWidth = 2;
        ctx.fillStyle = 'rgba(102, 126, 234, 0.3)';

        ctx.beginPath();
        upperLip.forEach((idx, i) => {
            const point = landmarks[idx];
            const x = point.x * width;
            const y = point.y * height;
            if (i === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
        });
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        ctx.beginPath();
        lowerLip.forEach((idx, i) => {
            const point = landmarks[idx];
            const x = point.x * width;
            const y = point.y * height;
            if (i === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
        });
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
    }

    private updateLipIndicator(detected: boolean): void {
        const indicator = document.getElementById('lipIndicator');
        if (indicator) {
            indicator.textContent = detected ? '✓ 입술 인식됨' : '입술 인식 중...';
            indicator.style.background = detected ? 'rgba(46, 204, 113, 0.9)' : 'rgba(102, 126, 234, 0.9)';
        }
    }

    private initializeSpeechRecognition(): void {
        const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
        
        if (SpeechRecognition) {
            this.recognition = new SpeechRecognition();
            this.recognition.continuous = true;
            this.recognition.interimResults = false;
        }
    }

    private async startRecording(): Promise<void> {
        if (!this.videoStream) return;

        const recordBtn = document.getElementById('recordBtn') as HTMLButtonElement;
        const stopBtn = document.getElementById('stopBtn') as HTMLButtonElement;

        recordBtn.disabled = true;
        stopBtn.disabled = false;
        recordBtn.classList.add('recording');

        this.isRecording = true;
        this.recordedChunks = [];

        this.lipSyncAnalyzer.startRecording();

        this.mediaRecorder = new MediaRecorder(this.videoStream);
        this.mediaRecorder.ondataavailable = (event) => {
            if (event.data.size > 0) {
                this.recordedChunks.push(event.data);
            }
        };

        this.mediaRecorder.start();

        if (this.recognition) {
            this.recognition.lang = this.selection.language === 'ko' ? 'ko-KR' : 'en-US';
            this.recognition.start();
        }
    }

    private stopRecording(): void {
        const recordBtn = document.getElementById('recordBtn') as HTMLButtonElement;
        const stopBtn = document.getElementById('stopBtn') as HTMLButtonElement;

        recordBtn.disabled = false;
        stopBtn.disabled = true;
        recordBtn.classList.remove('recording');

        this.isRecording = false;

        if (this.mediaRecorder && this.mediaRecorder.state !== 'inactive') {
            this.mediaRecorder.stop();
        }

        if (this.recognition) {
            this.recognition.stop();
            this.recognition.onresult = async (event: any) => {
                const transcript = event.results[event.results.length - 1][0].transcript;
                await this.performIntegratedAnalysis(transcript);
            };
        }
    }

    private handleFileUpload(file: File): void {
        alert('파일 업로드 기능은 음성 인식을 위해 실시간 녹화를 권장합니다.');
    }

    private async performIntegratedAnalysis(recognizedText: string): Promise<void> {
        const originalText = this.currentSentence;

        const result = await this.lipSyncAnalyzer.analyzeLipSync(
            originalText,
            recognizedText,
            this.selection.language!
        );

        this.displayAnalysisResult(result, originalText, recognizedText);
    }

    private displayAnalysisResult(
        result: LipSyncAnalysisResult,
        originalText: string,
        recognizedText: string
    ): void {
        document.getElementById('analysisResult')!.style.display = 'block';
        document.getElementById('accuracyScore')!.textContent = result.finalScore.toString();
        document.getElementById('originalText')!.textContent = originalText;
        document.getElementById('recognizedText')!.textContent = recognizedText || '음성이 인식되지 않았습니다.';

        const feedback = this.generateEnhancedFeedback(result);
        document.getElementById('feedbackText')!.innerHTML = feedback;

        this.renderTimeline(result.detailedAnalysis.timeline);
        this.renderErrorList(result.detailedAnalysis.errors);

        document.getElementById('analysisResult')!.scrollIntoView({ behavior: 'smooth' });
    }

    // private generateEnhancedFeedback(result: LipSyncAnalysisResult): string {
    //     let feedback = '';

    //     if (result.finalScore >= 90) {
    //         feedback += '<div class="feedback-excellent">🎉 <strong>훌륭합니다!</strong></div>';
    //         feedback += '<p>발음과 입모양이 모두 정확합니다. 계속 이렇게 연습하세요!</p>';
    //     } else if (result.finalScore >= 70) {
    //         feedback += '<div class="feedback-good">👍 <strong>잘하셨습니다!</strong></div>';
    //         feedback += '<p>대부분 정확하지만 몇 가지 개선할 부분이 있습니다.</p>';
    //     } else if (result.finalScore >= 50) {
    //         feedback += '<div class="feedback-fair">💪 <strong>좋은 시도입니다!</strong></div>';
    //         feedback += '<p>더 연습이 필요합니다. 아래 피드백을 참고하세요.</p>';
    //     } else {
    //         feedback += '<div class="feedback-poor">📚 <strong>더 연습해봅시다!</strong></div>';
    //         feedback += '<p>천천히 따라하면서 입모양에 집중해보세요.</p>';
    //     }

    //     feedback += '<div class="score-breakdown">';
    //     feedback += `<div class="score-item">
    //         <span class="score-label">음성 정확도</span>
    //         <div class="score-bar">
    //             <div class="score-fill" style="width: ${result.speechScore}%"></div>
    //         </div>
    //         <span class="score-value">${result.speechScore}%</span>
    //     </div>`;
    //     feedback += `<div class="score-item">
    //         <span class="score-label">입모양 정확도</span>
    //         <div class="score-bar">
    //             <div class="score-fill" style="width: ${Math.round(result.lipSyncScore)}%"></div>
    //         </div>
    //         <span class="score-value">${Math.round(result.lipSyncScore)}%</span>
    //     </div>`;
    //     feedback += '</div>';

    //     if (result.detailedAnalysis.errors.length > 0) {
    //         feedback += '<div class="improvement-tips">';
    //         feedback += '<h4>개선이 필요한 부분:</h4>';
    //         feedback += '<ul>';
            
    //         const topErrors = result.detailedAnalysis.errors
    //             .filter(e => e.severity === 'high')
    //             .slice(0, 3);

    //         for (const error of topErrors) {
    //             feedback += `<li><strong>"${error.phoneme}"</strong> 발음 시: ${error.errorType}</li>`;
    //         }
            
    //         if (topErrors.length === 0 && result.detailedAnalysis.errors.length > 0) {
    //             const mediumErrors = result.detailedAnalysis.errors
    //                 .filter(e => e.severity === 'medium')
    //                 .slice(0, 3);
                
    //             for (const error of mediumErrors) {
    //                 feedback += `<li><strong>"${error.phoneme}"</strong> 발음 시: ${error.errorType}</li>`;
    //             }
    //         }
            
    //         feedback += '</ul>';
    //         feedback += '</div>';
    //     }

    //     return feedback;
    // }
        private generateEnhancedFeedback(result: LipSyncAnalysisResult): string {
        let feedback = '';

        // 종합 평가
        if (result.finalScore >= 90) {
            feedback += '<div class="feedback-excellent">🎉 <strong>훌륭합니다!</strong></div>';
            feedback += '<p>발음과 입모양이 모두 정확합니다. 계속 이렇게 연습하세요!</p>';
        } else if (result.finalScore >= 70) {
            feedback += '<div class="feedback-good">👍 <strong>잘하셨습니다!</strong></div>';
            feedback += '<p>대부분 정확하지만 몇 가지 개선할 부분이 있습니다.</p>';
        } else if (result.finalScore >= 50) {
            feedback += '<div class="feedback-fair">💪 <strong>좋은 시도입니다!</strong></div>';
            feedback += '<p>더 연습이 필요합니다. 아래 피드백을 참고하세요.</p>';
        } else {
            feedback += '<div class="feedback-poor">📚 <strong>더 연습해봅시다!</strong></div>';
            feedback += '<p>천천히 따라하면서 입모양에 집중해보세요.</p>';
        }

        // 세부 점수
        feedback += '<div class="score-breakdown">';
        feedback += `<div class="score-item">
            <span class="score-label">음성 정확도</span>
            <div class="score-bar">
                <div class="score-fill" style="width: ${result.speechScore}%"></div>
            </div>
            <span class="score-value">${result.speechScore}%</span>
        </div>`;
        feedback += `<div class="score-item">
            <span class="score-label">입모양 정확도</span>
            <div class="score-bar">
                <div class="score-fill" style="width: ${Math.round(result.lipSyncScore)}%"></div>
            </div>
            <span class="score-value">${Math.round(result.lipSyncScore)}%</span>
        </div>`;
        feedback += '</div>';

        // 🔥 구체적인 개선 사항 (개선됨)
        if (result.detailedAnalysis.errors.length > 0) {
            feedback += '<div class="improvement-tips">';
            feedback += '<h4>개선이 필요한 부분:</h4>';
            feedback += '<ul>';
            
            // 심각도 높은 에러 우선
            const topErrors = result.detailedAnalysis.errors
                .filter(e => e.severity === 'high' && e.phoneme && e.phoneme.trim() !== '')
                .slice(0, 3);

            if (topErrors.length > 0) {
                for (const error of topErrors) {
                    feedback += `<li><strong>"${error.phoneme}"</strong> 발음 시: ${error.errorType}</li>`;
                }
            } else {
                // 높은 심각도가 없으면 중간 심각도 표시
                const mediumErrors = result.detailedAnalysis.errors
                    .filter(e => e.severity === 'medium' && e.phoneme && e.phoneme.trim() !== '')
                    .slice(0, 3);
                
                if (mediumErrors.length > 0) {
                    for (const error of mediumErrors) {
                        feedback += `<li><strong>"${error.phoneme}"</strong> 발음 시: ${error.errorType}</li>`;
                    }
                } else {
                    // 에러는 있지만 표시할 내용이 없는 경우
                    feedback += '<li>전반적으로 입모양을 더 정확하게 해주세요.</li>';
                }
            }
            
            feedback += '</ul>';
            feedback += '</div>';
        } else {
            // 에러가 없는 경우
            feedback += '<div class="improvement-tips" style="background: #d4edda; border-left-color: #28a745;">';
            feedback += '<h4>✅ 완벽합니다!</h4>';
            feedback += '<p>모든 발음이 정확합니다. 계속 연습하세요!</p>';
            feedback += '</div>';
        }

        return feedback;
    }


    private renderTimeline(timeline: TimelineEvent[]): void {
        const container = document.getElementById('timelineContainer');
        if (!container) return;

        if (timeline.length === 0) {
            container.innerHTML = '';
            return;
        }

        container.innerHTML = '<h4>발음 타임라인</h4>';
        const timelineDiv = document.createElement('div');
        timelineDiv.className = 'timeline-visualization';

        for (const event of timeline) {
            const item = document.createElement('div');
            item.className = `timeline-item ${event.isCorrect ? 'correct' : 'incorrect'}`;
            item.title = `예상: ${event.expectedViseme}, 실제: ${event.actualViseme}, 신뢰도: ${Math.round(event.confidence * 100)}%`;
            item.style.width = `${100 / timeline.length}%`;
            timelineDiv.appendChild(item);
        }

        container.appendChild(timelineDiv);
    }

    // private renderErrorList(errors: VisemeError[]): void {
    //     const container = document.getElementById('errorListContainer');
    //     if (!container) return;

    //     if (errors.length === 0) {
    //         container.innerHTML = '<p class="no-errors">✅ 발견된 오류가 없습니다!</p>';
    //         return;
    //     }

    //     container.innerHTML = '<h4>상세 오류 분석</h4>';
    //     const list = document.createElement('ul');
    //     list.className = 'error-list';

    //     for (const error of errors) {
    //         const item = document.createElement('li');
    //         item.className = `error-item severity-${error.severity}`;
    //         item.innerHTML = `
    //             <span class="error-position">#${error.position + 1}</span>
    //             <span class="error-phoneme">"${error.phoneme}"</span>
    //             <span class="error-description">${error.errorType}</span>
    //         `;
    //         list.appendChild(item);
    //     }

    //     container.appendChild(list);
    // }
    private renderErrorList(errors: VisemeError[]): void {
        const container = document.getElementById('errorListContainer');
        if (!container) return;

        // 🔥 유효한 에러만 필터링
        const validErrors = errors.filter(e => e.phoneme && e.phoneme.trim() !== '');

        if (validErrors.length === 0) {
            container.innerHTML = '<p class="no-errors">✅ 발견된 오류가 없습니다!</p>';
            return;
        }

        container.innerHTML = '<h4>상세 오류 분석</h4>';
        const list = document.createElement('ul');
        list.className = 'error-list';

        for (const error of validErrors) {
            const item = document.createElement('li');
            item.className = `error-item severity-${error.severity}`;
            
            // 🔥 안전한 HTML 생성
            const position = error.position + 1;
            const phoneme = error.phoneme || '알 수 없음';
            const description = error.errorType || '입 모양을 확인하세요';
            
            item.innerHTML = `
                <span class="error-position">#${position}</span>
                <span class="error-phoneme">"${phoneme}"</span>
                <span class="error-description">${description}</span>
            `;
            list.appendChild(item);
        }

        container.appendChild(list);
    }


    private retryPractice(): void {
        document.getElementById('analysisResult')!.style.display = 'none';
        window.scrollTo({ top: 0, behavior: 'smooth' });
    }

    private cleanup(): void {
        if (this.videoStream) {
            this.videoStream.getTracks().forEach(track => track.stop());
            this.videoStream = null;
        }
        if (this.faceMesh) {
            this.faceMesh.close();
            this.faceMesh = null;
        }
        if (this.recognition) {
            this.recognition.stop();
        }
        this.isRecording = false;
    }
}

// Initialize app
new AppState();

