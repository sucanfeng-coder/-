"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
/**
 * 丰富 Neo4j 知识图谱内容
 * 为所有技能添加常见错误和纠正方法
 */
const neo4j_1 = require("../utils/neo4j");
const dotenv_1 = __importDefault(require("dotenv"));
dotenv_1.default.config();
// 技能-错误-纠正数据
const skillMistakeData = [
    // S01 正手发长球
    {
        skillId: 'S01',
        mistakes: [
            {
                id: 'M01-1',
                name: '击球点过低',
                description: '击球时球已下落过低，导致发球弧度不够',
                category: '击球点',
                corrections: [
                    { id: 'C01-1', method: '提高抛球高度', steps: ['将球抛至胸前高度', '在球下落到腰部时击球', '保持手臂伸直'] }
                ]
            },
            {
                id: 'M01-2',
                name: '发力方向错误',
                description: '挥拍方向偏向侧面而非向前上方',
                category: '发力',
                corrections: [
                    { id: 'C01-2', method: '调整挥拍轨迹', steps: ['从后下方向前上方挥拍', '击球时拍面朝上', '跟随动作向目标方向'] }
                ]
            }
        ]
    },
    // S02 反手发短球
    {
        skillId: 'S02',
        mistakes: [
            {
                id: 'M02-1',
                name: '发球过高',
                description: '球过网时高度过高，容易被对方扑杀',
                category: '控制',
                corrections: [
                    { id: 'C02-1', method: '控制击球力度', steps: ['轻握球拍', '用手腕轻推', '球刚过网即可'] }
                ]
            },
            {
                id: 'M02-2',
                name: '落点不准',
                description: '发球落点偏离前发球线',
                category: '落点',
                corrections: [
                    { id: 'C02-2', method: '固定发球动作', steps: ['保持站位稳定', '眼睛看向目标', '重复练习同一动作'] }
                ]
            }
        ]
    },
    // S03 正手高远球
    {
        skillId: 'S03',
        mistakes: [
            {
                id: 'M03-1',
                name: '击球点靠后',
                description: '击球点在身体后方，无法充分发力',
                category: '击球点',
                corrections: [
                    { id: 'C03-1', method: '提前移动到位', steps: ['判断来球落点', '快速移动到球下方', '在身体前上方击球'] }
                ]
            },
            {
                id: 'M03-2',
                name: '转体不充分',
                description: '击球时身体未充分转动，力量不足',
                category: '发力',
                corrections: [
                    { id: 'C03-2', method: '加强转体练习', steps: ['侧身准备', '蹬地转髋', '带动肩膀和手臂'] }
                ]
            }
        ]
    },
    // S04 网前搓球
    {
        skillId: 'S04',
        mistakes: [
            {
                id: 'M04-1',
                name: '搓球过高',
                description: '球过网后弹起过高',
                category: '控制',
                corrections: [
                    { id: 'C04-1', method: '调整拍面角度', steps: ['拍面稍微下压', '轻触球托', '向前推送'] }
                ]
            },
            {
                id: 'M04-2',
                name: '球不转',
                description: '搓球后球没有旋转，容易被对方回击',
                category: '技术',
                corrections: [
                    { id: 'C04-2', method: '增加摩擦', steps: ['拍面切削球托', '手腕快速翻转', '增加接触时间'] }
                ]
            }
        ]
    },
    // S05 网前挑球
    {
        skillId: 'S05',
        mistakes: [
            {
                id: 'M05-1',
                name: '挑球不到位',
                description: '挑球落点在中场，容易被对方杀球',
                category: '落点',
                corrections: [
                    { id: 'C05-1', method: '加大挥拍幅度', steps: ['降低重心', '从下向上挥拍', '充分跟随'] }
                ]
            },
            {
                id: 'M05-2',
                name: '挑球弧度低',
                description: '球飞行弧度过低，容易被拦截',
                category: '弧度',
                corrections: [
                    { id: 'C05-2', method: '调整击球角度', steps: ['拍面朝上', '向上发力', '球过头顶高度'] }
                ]
            }
        ]
    },
    // S06 后场吊球
    {
        skillId: 'S06',
        mistakes: [
            {
                id: 'M06-1',
                name: '吊球过高',
                description: '球过网后下落慢，给对方充足时间',
                category: '控制',
                corrections: [
                    { id: 'C06-1', method: '控制击球力度', steps: ['减小挥拍幅度', '轻触球', '让球贴网下落'] }
                ]
            },
            {
                id: 'M06-2',
                name: '动作暴露',
                description: '吊球动作与高远球差异明显',
                category: '隐蔽性',
                corrections: [
                    { id: 'C06-2', method: '统一准备动作', steps: ['引拍动作一致', '最后时刻变化', '手腕控制落点'] }
                ]
            }
        ]
    },
    // S07 扣杀球
    {
        skillId: 'S07',
        mistakes: [
            {
                id: 'M07-1',
                name: '杀球下网',
                description: '杀球角度过大导致下网',
                category: '角度',
                corrections: [
                    { id: 'C07-1', method: '调整击球点', steps: ['在最高点击球', '拍面稍微朝前', '向下压腕'] }
                ]
            },
            {
                id: 'M07-2',
                name: '杀球无力',
                description: '杀球速度慢，威胁不大',
                category: '发力',
                corrections: [
                    { id: 'C07-2', method: '加强核心发力', steps: ['蹬地起跳', '转体收腹', '鞭打发力'] }
                ]
            }
        ]
    },
    // S08 接杀挡网
    {
        skillId: 'S08',
        mistakes: [
            {
                id: 'M08-1',
                name: '挡网过高',
                description: '挡网球弹起过高被对方扑杀',
                category: '控制',
                corrections: [
                    { id: 'C08-1', method: '借力卸力', steps: ['拍面稍后仰', '不主动发力', '让球自然弹回'] }
                ]
            },
            {
                id: 'M08-2',
                name: '反应慢',
                description: '对杀球反应不及时',
                category: '反应',
                corrections: [
                    { id: 'C08-2', method: '提前准备', steps: ['保持低重心', '拍子在身前', '眼睛盯球'] }
                ]
            }
        ]
    },
    // S09 平抽挡
    {
        skillId: 'S09',
        mistakes: [
            {
                id: 'M09-1',
                name: '抽球过高',
                description: '平抽球弧度过高被对方压制',
                category: '弧度',
                corrections: [
                    { id: 'C09-1', method: '压低出球', steps: ['拍面平行地面', '向前推送', '球贴网而过'] }
                ]
            },
            {
                id: 'M09-2',
                name: '节奏混乱',
                description: '平抽对抗中节奏被打乱',
                category: '节奏',
                corrections: [
                    { id: 'C09-2', method: '保持稳定节奏', steps: ['小幅度挥拍', '快速还原', '主动变化节奏'] }
                ]
            }
        ]
    },
    // S10 步法移动
    {
        skillId: 'S10',
        mistakes: [
            {
                id: 'M10-1',
                name: '启动慢',
                description: '移动启动反应慢',
                category: '反应',
                corrections: [
                    { id: 'C10-1', method: '保持预动状态', steps: ['膝盖微屈', '重心前倾', '随时准备移动'] }
                ]
            },
            {
                id: 'M10-2',
                name: '回位不及时',
                description: '击球后未能及时回到中心位置',
                category: '回位',
                corrections: [
                    { id: 'C10-2', method: '养成回位习惯', steps: ['击球后立即回位', '小碎步调整', '保持在场地中心'] }
                ]
            }
        ]
    }
];
// 练习数据
const drillData = [
    { id: 'D01', name: '定点发球练习', description: '在固定位置练习发球落点', intensity: '低', skillIds: ['S01', 'S02'] },
    { id: 'D02', name: '高远球对拉', description: '两人对拉高远球练习', intensity: '中', skillIds: ['S03'] },
    { id: 'D03', name: '网前搓球练习', description: '网前搓球和挑球组合练习', intensity: '低', skillIds: ['S04', 'S05'] },
    { id: 'D04', name: '吊杀组合练习', description: '后场吊球和杀球交替练习', intensity: '高', skillIds: ['S06', 'S07'] },
    { id: 'D05', name: '接杀练习', description: '多球接杀挡网练习', intensity: '高', skillIds: ['S08'] },
    { id: 'D06', name: '平抽对抗', description: '中场平抽挡对抗练习', intensity: '高', skillIds: ['S09'] },
    { id: 'D07', name: '步法训练', description: '四角步法移动练习', intensity: '中', skillIds: ['S10'] },
    { id: 'D08', name: '发球接发练习', description: '发球和接发球组合练习', intensity: '中', skillIds: ['S01', 'S02', 'S04'] }
];
async function enrichKnowledgeGraph() {
    console.log('开始丰富知识图谱内容...');
    // 1. 添加 Mistake 和 Correction 节点
    for (const skill of skillMistakeData) {
        console.log(`处理技能 ${skill.skillId}...`);
        for (const mistake of skill.mistakes) {
            // 创建 Mistake 节点
            const createMistakeCypher = `
        MERGE (m:Mistake:KGNode {id: $mistakeId})
        SET m.name = $name,
            m.description = $description,
            m.category = $category
        RETURN m
      `;
            await (0, neo4j_1.runQuery)(createMistakeCypher, {
                mistakeId: mistake.id,
                name: mistake.name,
                description: mistake.description,
                category: mistake.category
            }, 'WRITE');
            // 创建 Skill -> Mistake 关系
            const linkMistakeCypher = `
        MATCH (s:Skill {id: $skillId})
        MATCH (m:Mistake {id: $mistakeId})
        MERGE (s)-[:HAS_MISTAKE]->(m)
      `;
            await (0, neo4j_1.runQuery)(linkMistakeCypher, {
                skillId: skill.skillId,
                mistakeId: mistake.id
            }, 'WRITE');
            // 创建 Correction 节点和关系
            for (const correction of mistake.corrections) {
                const createCorrectionCypher = `
          MERGE (c:Correction:KGNode {id: $correctionId})
          SET c.method = $method,
              c.steps = $steps
          RETURN c
        `;
                await (0, neo4j_1.runQuery)(createCorrectionCypher, {
                    correctionId: correction.id,
                    method: correction.method,
                    steps: correction.steps
                }, 'WRITE');
                const linkCorrectionCypher = `
          MATCH (m:Mistake {id: $mistakeId})
          MATCH (c:Correction {id: $correctionId})
          MERGE (m)-[:FIXED_BY]->(c)
        `;
                await (0, neo4j_1.runQuery)(linkCorrectionCypher, {
                    mistakeId: mistake.id,
                    correctionId: correction.id
                }, 'WRITE');
            }
        }
    }
    console.log('Mistake 和 Correction 节点添加完成');
    // 2. 添加 Drill 节点
    for (const drill of drillData) {
        console.log(`添加练习 ${drill.id}...`);
        const createDrillCypher = `
      MERGE (d:Drill:KGNode {id: $drillId})
      SET d.name = $name,
          d.description = $description,
          d.intensity = $intensity
      RETURN d
    `;
        await (0, neo4j_1.runQuery)(createDrillCypher, {
            drillId: drill.id,
            name: drill.name,
            description: drill.description,
            intensity: drill.intensity
        }, 'WRITE');
        // 创建 Drill -> Skill 关系
        for (const skillId of drill.skillIds) {
            const linkDrillCypher = `
        MATCH (d:Drill {id: $drillId})
        MATCH (s:Skill {id: $skillId})
        MERGE (d)-[:IMPROVES]->(s)
      `;
            await (0, neo4j_1.runQuery)(linkDrillCypher, {
                drillId: drill.id,
                skillId: skillId
            }, 'WRITE');
        }
    }
    console.log('Drill 节点添加完成');
    console.log('知识图谱丰富完成！');
}
// 运行脚本
enrichKnowledgeGraph()
    .then(() => process.exit(0))
    .catch(err => {
    console.error('错误:', err);
    process.exit(1);
});
//# sourceMappingURL=enrich-knowledge-graph.js.map