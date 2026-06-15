<template>
  <div>
    <PageHead title="知识文章">
      <template v-slot:buttons>
        <el-button @click="handleEdit({})" type="primary">{{ $t('common.add') }}</el-button>
      </template>
    </PageHead>
    <TableSearch :form-items="formItem" @search="handleSearch" />
    <el-table :data="tableData" style="width: 100%; margin-top: 25px">
      <el-table-column label="文章标题" fixed="left">
        <template #default="scope">
          <div style="display: flex; align-items: center">
            <el-icon><timer /></el-icon>
            <span>{{ scope.row.title }}</span>
          </div>
        </template>
      </el-table-column>

      <el-table-column label="分类" width="200">
        <template #default="scope">
          <div style="display: flex; align-items: center">
            <el-icon><timer /></el-icon>
            <span>{{ categoryMap[scope.row.categoryId] }}</span>
          </div>
        </template>
      </el-table-column>

      <el-table-column prop="authorName" label="作者" width="150" />
      <el-table-column prop="readCount" label="阅读量" width="150" />
      <el-table-column prop="updateAt" label="发布时间" width="150" />

      <el-table-column label="操作" width="240" fixed="right">
        <template #default="scope">
          <el-button @click="handleEdit(scope.row)" text type="primary"
            >编辑</el-button
          >
          <el-button
            @click="handlePublish(scope.row)"
            v-if="scope.row.status === 0 || scope.row.status === 2"
            text
            type="success"
            >发布</el-button
          >
          <el-button
            @click="handleUnpublish(scope.row)"
            v-if="scope.row.status === 1"
            text
            type="warning"
            >下线</el-button
          >
          <el-button @click="handleDelete(scope.row)" text type="danger"
            >删除</el-button
          >
        </template>
      </el-table-column>
    </el-table>
    <el-pagination
      style="margin-top: 25px"
      background
      layout="prev, pager, next"
      :total="pagination.total"
      :current-page="pagination.currentPage"
      :page-size="pagination.size"
      @current-change="
        (val) => {
          pagination.currentPage = val;
          handleSearch();
        }
      "
    ></el-pagination>
    <ArticleDialog
      v-model:modelValue="dialogVisible"
      :categoryList="categoryList"
      @success="handleSuccess"
      :article="currentArticle"
    />
  </div>
</template>

<script setup>
import { onMounted, reactive, ref } from "vue";
import PageHead from "@/components/PageHead.vue";
import TableSearch from "@/components/TableSearch.vue";
import {
  categoryTree,
  articlePage,
  getArticleDetail,
  deleteArticle,
  changeArticleStatus,
} from "@/api/admin";
import ArticleDialog from "@/components/ArticleDialog.vue";
import { ElMessageBox, ElMessage } from "element-plus";

const formItem = reactive([
  { comp: "input", prop: "title", label: "标题", placeholder: "请输入标题" },
  {
    comp: "select",
    prop: "categoryId",
    label: "分类",
    placeholder: "请选择分类",
    options: [],
  },
  {
    comp: "select",
    prop: "status",
    label: "状态",
    placeholder: "请输入文章内容",
    options: [
      {
        label: "全部",
        value: "",
      },
      {
        label: "草稿",
        value: 0,
      },
      {
        label: "已发布",
        value: 1,
      },
      {
        label: "已下线",
        value: 2,
      },
    ],
  },
]);

//分页参数
const pagination = reactive({
  currentPage: 1,
  size: 10,
  total: 0,
});
const handleSearch = async (formData) => {
  console.log(formData);
  const params = { ...formData, ...pagination };
  console.log("请求参数:", params);
  const res = await articlePage(params);
  console.log("后端返回数据:", res);
  const { records, total } = res;
  console.log("records:", records);
  console.log("total:", total);
  tableData.value = records;
  pagination.total = total;
};
//新增和编辑

const handleSuccess = () => {
  dialogVisible.value = false;
  handleSearch();
};
const handleEdit = (row) => {
  console.log("row:", row);
  if (!row.id) {
    currentArticle.value = null;
    dialogVisible.value = true;
  } else {
    getArticleDetail(row.id).then((res) => {
      console.log("res:", res);
      currentArticle.value = res;
      dialogVisible.value = true;
    });
  }
};
//发布和下线/删除
const handlePublish = (row) => {
  ElMessageBox.confirm(`确认发布文章${row.title}吗？`, "确认", {
    confirmButtonText: "确定",
    cancelButtonText: "取消",
    type: "info",
  }).then(() => {
    changeArticleStatus(row.id, { status: 1 }).then(() => {
      ElMessage.success(`发布成功`);
      handleSearch();
    });
  });
};

const handleUnpublish = (row) => {
  ElMessageBox.confirm(`确认下线文章${row.title}吗？`, "确认", {
    confirmButtonText: "确定",
    cancelButtonText: "取消",
    type: "warning",
  }).then(() => {
    changeArticleStatus(row.id, { status: 2 }).then(() => {
      ElMessage.success(`下线成功`);
      handleSearch();
    });
  });
};
const handleDelete = (row) => {
  ElMessageBox.confirm(`确认删除文章${row.title}吗？`, "确认", {
    confirmButtonText: "确定",
    cancelButtonText: "取消",
    type: "danger",
  }).then(() => {
    deleteArticle(row.id).then(() => {
      ElMessage.success(`删除成功`);
      handleSearch();
    });
  });
};

//分类映射
const categoryMap = reactive({});
//分类列表
const categoryList = ref([]);
//列表参数
const tableData = ref([]);
//新增和编辑
const dialogVisible = ref(false);
const currentArticle = ref(null);
onMounted(async () => {
  const res = await categoryTree();
  categoryList.value = res.map((item) => {
    categoryMap[item.id] = item.categoryName;
    return { value: item.id, label: item.categoryName };
  });
  formItem[1].options = categoryList.value;
  handleSearch();
});
</script>
