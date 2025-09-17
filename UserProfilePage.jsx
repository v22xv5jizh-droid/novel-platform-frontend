import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  BookOpenIcon, 
  BookmarkIcon, 
  ClockIcon,
  UserIcon,
  TrophyIcon
} from '@heroicons/react/24/outline';
import axios from 'axios';

const UserProfilePage = () => {
  const { user } = useAuth();
  const [userProgress, setUserProgress] = useState([]);
  const [bookmarks, setBookmarks] = useState([]);
  const [novels, setNovels] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchUserData = async () => {
      try {
        // 獲取所有小說（用於顯示標題）
        const novelsResponse = await axios.get('/api/novels');
        setNovels(novelsResponse.data);

        // 獲取用戶閱讀進度
        const progressResponse = await axios.get('/api/users/me/progress');
        setUserProgress(progressResponse.data);

        // 獲取用戶書籤
        const bookmarksResponse = await axios.get('/api/users/me/bookmarks');
        setBookmarks(bookmarksResponse.data);
      } catch (error) {
        console.error('Failed to fetch user data:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchUserData();
  }, []);

  const getNovelById = (novelId) => {
    return novels.find(novel => novel.id === novelId);
  };

  const getReadingStats = () => {
    const totalNovels = userProgress.length;
    const completedNovels = userProgress.filter(p => p.read_percentage >= 100).length;
    const totalBookmarks = bookmarks.length;
    
    return { totalNovels, completedNovels, totalBookmarks };
  };

  const stats = getReadingStats();

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="animate-pulse">
          <div className="h-8 bg-muted rounded w-1/4 mb-6"></div>
          <div className="grid md:grid-cols-3 gap-6 mb-8">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-24 bg-muted rounded"></div>
            ))}
          </div>
          <div className="h-64 bg-muted rounded"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      {/* 用戶資訊 */}
      <div className="text-center mb-8">
        <div className="w-24 h-24 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-4">
          <UserIcon className="w-12 h-12 text-primary" />
        </div>
        <h1 className="text-3xl font-bold mb-2">{user?.username}</h1>
        <p className="text-muted-foreground">
          加入時間：{user?.created_at ? new Date(user.created_at).toLocaleDateString() : '未知'}
        </p>
        {user?.last_login && (
          <p className="text-sm text-muted-foreground">
            最後登入：{new Date(user.last_login).toLocaleString()}
          </p>
        )}
      </div>

      {/* 統計資訊 */}
      <div className="grid md:grid-cols-3 gap-6 mb-8">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">閱讀中的小說</CardTitle>
            <BookOpenIcon className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalNovels}</div>
            <p className="text-xs text-muted-foreground">
              已完成 {stats.completedNovels} 部
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">收藏書籤</CardTitle>
            <BookmarkIcon className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalBookmarks}</div>
            <p className="text-xs text-muted-foreground">
              收藏的章節
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">完成率</CardTitle>
            <TrophyIcon className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {stats.totalNovels > 0 ? Math.round((stats.completedNovels / stats.totalNovels) * 100) : 0}%
            </div>
            <p className="text-xs text-muted-foreground">
              小說完成率
            </p>
          </CardContent>
        </Card>
      </div>

      {/* 詳細資訊 */}
      <Tabs defaultValue="progress" className="w-full">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="progress">閱讀進度</TabsTrigger>
          <TabsTrigger value="bookmarks">我的書籤</TabsTrigger>
        </TabsList>

        <TabsContent value="progress" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>我的閱讀進度</CardTitle>
              <CardDescription>
                {userProgress.length > 0 ? `共 ${userProgress.length} 部小說` : '還沒有開始閱讀任何小說'}
              </CardDescription>
            </CardHeader>
            <CardContent>
              {userProgress.length > 0 ? (
                <div className="space-y-4">
                  {userProgress.map((progress) => {
                    const novel = getNovelById(progress.novel_id);
                    if (!novel) return null;

                    return (
                      <div key={progress.id} className="flex items-center justify-between p-4 border rounded-lg">
                        <div className="flex-1">
                          <h3 className="font-medium">{novel.title}</h3>
                          <p className="text-sm text-muted-foreground mb-2">
                            作者：{novel.author}
                          </p>
                          <div className="flex items-center gap-2 mb-2">
                            <div className="flex-1 bg-muted rounded-full h-2">
                              <div 
                                className="bg-primary h-2 rounded-full transition-all"
                                style={{ width: `${progress.read_percentage}%` }}
                              ></div>
                            </div>
                            <span className="text-sm text-muted-foreground min-w-[3rem]">
                              {Math.round(progress.read_percentage)}%
                            </span>
                          </div>
                          <div className="flex items-center gap-4 text-xs text-muted-foreground">
                            <span className="flex items-center gap-1">
                              <ClockIcon className="w-3 h-3" />
                              {new Date(progress.last_read_at).toLocaleDateString()}
                            </span>
                            {progress.read_percentage >= 100 && (
                              <Badge variant="secondary" className="text-xs">
                                已完成
                              </Badge>
                            )}
                          </div>
                        </div>
                        <Button asChild>
                          <Link to={`/novels/${novel.id}`}>
                            {progress.read_percentage >= 100 ? '重新閱讀' : '繼續閱讀'}
                          </Link>
                        </Button>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="text-center py-8">
                  <BookOpenIcon className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
                  <h3 className="text-lg font-semibold mb-2">還沒有閱讀記錄</h3>
                  <p className="text-muted-foreground mb-4">
                    開始閱讀您的第一部小說吧！
                  </p>
                  <Button asChild>
                    <Link to="/novels">瀏覽小說</Link>
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="bookmarks" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>我的書籤</CardTitle>
              <CardDescription>
                {bookmarks.length > 0 ? `共 ${bookmarks.length} 個書籤` : '還沒有收藏任何章節'}
              </CardDescription>
            </CardHeader>
            <CardContent>
              {bookmarks.length > 0 ? (
                <div className="space-y-4">
                  {bookmarks.map((bookmark) => {
                    const chapter = bookmark.chapter;
                    const novel = chapter ? getNovelById(chapter.novel_id) : null;
                    
                    if (!chapter || !novel) return null;

                    return (
                      <div key={bookmark.id} className="flex items-center justify-between p-4 border rounded-lg">
                        <div className="flex-1">
                          <h3 className="font-medium">{chapter.title}</h3>
                          <p className="text-sm text-muted-foreground">
                            來自：{novel.title}
                          </p>
                          <p className="text-xs text-muted-foreground mt-1">
                            收藏時間：{new Date(bookmark.created_at).toLocaleDateString()}
                          </p>
                        </div>
                        <Button variant="outline" asChild>
                          <Link to={`/novels/${novel.id}/chapters/${chapter.id}`}>
                            閱讀
                          </Link>
                        </Button>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="text-center py-8">
                  <BookmarkIcon className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
                  <h3 className="text-lg font-semibold mb-2">還沒有收藏書籤</h3>
                  <p className="text-muted-foreground mb-4">
                    在閱讀時點擊書籤圖標來收藏喜歡的章節
                  </p>
                  <Button asChild>
                    <Link to="/novels">開始閱讀</Link>
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default UserProfilePage;

