import type { BaseInternetAccountModel } from '@jbrowse/core/pluggableElementTypes'
import type {
  AppRootModel,
  JBrowseConfigModel,
  RootConfigModel,
} from '@jbrowse/core/util'

import type { ApolloInternetAccountModel } from './ApolloInternetAccount/model'
import type { ApolloPluginConfigModel } from './config'
import type { ApolloSessionModel } from './session'

export interface ApolloJBrowseConfigModel extends JBrowseConfigModel {
  configuration: RootConfigModel & { ApolloPlugin: ApolloPluginConfigModel }
}

export interface ApolloRootModel
  extends Omit<AppRootModel, 'session' | 'jbrowse'> {
  jbrowse: ApolloJBrowseConfigModel
  session: ApolloSessionModel
  internetAccounts: (BaseInternetAccountModel | ApolloInternetAccountModel)[]
}

export function isApolloInternetAccount(
  internetAccount: BaseInternetAccountModel | ApolloInternetAccountModel,
): internetAccount is ApolloInternetAccountModel {
  return internetAccount.type === 'ApolloInternetAccount'
}
