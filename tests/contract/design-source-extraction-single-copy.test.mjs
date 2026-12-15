import {describe,it,expect} from "vitest";
import {readFileSync,existsSync} from "node:fs";
import {join} from "node:path";
const ROOT=process.cwd();
const SKILL=join(ROOT,"skills/design-source-extraction/SKILL.md");
const EXAMPLES=join(ROOT,"skills/design-source-extraction/references/contract-examples.json");
const MARKER="<!-- c04-contract-examples -->";
const INPUT_KEYS=["design_source","target_elements","properties","states","acceptance_points"];
const read=p=>readFileSync(p,"utf8");
describe("ORACLE-EXTRACT-SINGLE-COPY",()=>{
  it("single-copy:marker-appears-exactly-once",()=>{
    const text=read(SKILL);
    expect(text.split(MARKER).length-1,"unique document example marker").toBe(1);
  });
  it("single-copy:pointer-sits-within-three-lines-after-marker",()=>{
    const text=read(SKILL);
    const at=text.indexOf(MARKER);
    expect(at,"marker required").toBeGreaterThanOrEqual(0);
    const window=text.slice(at).split("\n").slice(0,4);
    expect(window.some(line=>line.includes("references/contract-examples.json")),"pointer to references/contract-examples.json must follow the marker within 3 lines").toBe(true);
  });
  it("single-copy:examples-json-parses-with-five-inputs",()=>{
    expect(existsSync(EXAMPLES),"references/contract-examples.json must exist").toBe(true);
    const doc=JSON.parse(read(EXAMPLES));
    expect(Object.keys(doc.base.inputs).sort()).toEqual([...INPUT_KEYS].sort());
    for(const key of INPUT_KEYS){
      expect(doc.base.inputs[key],`inputs.${key} required`).toBeDefined();
      expect(Array.isArray(doc.base.inputs[key].blocks),`inputs.${key}.blocks array required`).toBe(true);
    }
  });
  it("single-copy:body-does-not-embed-the-example-json",()=>{
    const text=read(SKILL);
    expect(text.includes("```json"),"SKILL.md must not carry a second JSON copy").toBe(false);
    expect(text.includes('"missing_cases"'),"SKILL.md must not carry a second JSON copy").toBe(false);
  });
});
