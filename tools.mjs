import './engines/pilotzero.js'

export const limit = 2 * 1024 * 1024
const fieldLimit = 512 * 1024

export function decode(bytes) {
  return JSON.parse(new TextDecoder('utf-8', {fatal:true}).decode(bytes))
}

const definitions = {
  pilotzero: {
    description: 'Validate a PilotZero tour locally. Return step and distinct target counts only.',
    fields: {flow:'A PilotZero tour serialized as a JSON string'},
    run({flow}) {
      const {steps} = globalThis.PilotValidate(JSON.parse(flow))
      const timed = steps.filter(step=>step.waitSeconds)
      const result = {steps:steps.length, targets:new Set(steps.map(step=>step.target)).size}
      if (timed.length) {
        result.timedSteps = timed.length
        result.maxWaitSeconds = Math.max(...timed.map(step=>step.waitSeconds))
      }
      return result
    }
  }
}

export const tools = Object.entries(definitions).map(([name,{description,fields,optional={}}])=>({
  name, description,
  inputSchema:{
    type:'object',
    properties:Object.fromEntries(Object.entries({...fields,...optional}).map(([key,description])=>
      [key,{type:'string',minLength:1,maxLength:fieldLimit,description}])),
    required:Object.keys(fields), additionalProperties:false
  },
  annotations:{readOnlyHint:true,destructiveHint:false,idempotentHint:true,openWorldHint:false}
}))

export const record = value => value !== null && typeof value==='object' && !Array.isArray(value)

export async function invoke(name,args) {
  const tool = tools.find(t=>t.name===name)
  if (!tool) throw new Error('Unknown tool. Choose pilotzero.')
  const {required,properties} = tool.inputSchema
  if (!record(args) || required.some(k=>!Object.hasOwn(args,k)) ||
    Object.entries(args).some(([k,v])=>{
      if (!Object.hasOwn(properties,k)) return true
      if (v===undefined && !required.includes(k)) return false
      return typeof v!=='string' || !v.trim() || Buffer.byteLength(v)>fieldLimit ||
        v.length>properties[k].maxLength || /\p{Cs}/u.test(v)
    })) {
    throw new Error('Supply nonempty UTF-8 strings up to 512 KiB each. Required fields are '+required.join(', ')+'.')
  }
  // Never surface a parser exception containing submitted content to the client.
  try { return await definitions[name].run(args) }
  catch {
    throw new Error({
      pilotzero:'Check the tour JSON, its name and 1–12 steps with target, title and body. See API.md.',
    }[name])
  }
}
